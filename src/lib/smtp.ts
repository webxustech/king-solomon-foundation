import dns from "dns/promises";
import { isIP } from "net";
import nodemailer from "nodemailer";
import { prisma } from "./prisma";
import { decryptSecret } from "./crypto";
import { ALLOWED_SMTP_PORTS } from "./validators";

export interface SmtpDeliveryResult {
  sent: boolean;
  reason?: string;
}

const ALLOWED_PORT_SET = new Set<number>(ALLOWED_SMTP_PORTS);

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n"]+/g, " ").trim().slice(0, 200);
}

function isPrivateOrReservedIp(ip: string): boolean {
  const lower = ip.toLowerCase();
  if (
    lower === "::1" ||
    lower === "::" ||
    lower.startsWith("fe80:") ||
    lower.startsWith("fc") ||
    lower.startsWith("fd")
  ) {
    return true;
  }

  const v4 = lower.startsWith("::ffff:") ? lower.slice(7) : lower;
  const parts = v4.split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return false;
  }

  const [a, b] = parts;
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) ||
    a >= 224
  );
}

export async function assertSafeSmtpTarget(
  host: string,
  port: number
): Promise<void> {
  if (!ALLOWED_PORT_SET.has(port)) {
    throw new Error(
      "Only standard SMTP ports (25, 465, 587, 2525) are permitted."
    );
  }

  const cleanHost = host.trim().toLowerCase();
  if (
    !cleanHost ||
    cleanHost === "localhost" ||
    cleanHost.endsWith(".local") ||
    cleanHost.endsWith(".internal") ||
    cleanHost.endsWith(".localhost")
  ) {
    throw new Error("Invalid SMTP hostname.");
  }

  if (isIP(cleanHost)) {
    if (isPrivateOrReservedIp(cleanHost)) {
      throw new Error("Private or loopback SMTP hosts are not permitted.");
    }
    return;
  }

  let records: { address: string }[];
  try {
    records = await dns.lookup(cleanHost, { all: true });
  } catch {
    throw new Error("Unable to resolve SMTP hostname.");
  }

  if (!records.length || records.some((r) => isPrivateOrReservedIp(r.address))) {
    throw new Error("SMTP host resolved to a restricted network address.");
  }
}

async function getActiveTransporter() {
  const config = await prisma.smtpConfig.findUnique({
    where: { id: "default" },
  });

  if (!config || !config.enabled) {
    return { config, transporter: null, error: "SMTP delivery is disabled." };
  }

  if (!config.host || !config.username || !config.encryptedPassword) {
    return {
      config,
      transporter: null,
      error: "SMTP host, username, or password is not configured.",
    };
  }

  try {
    await assertSafeSmtpTarget(config.host, config.port);
  } catch (err) {
    return {
      config,
      transporter: null,
      error:
        err instanceof Error
          ? err.message
          : "Configured SMTP target is not permitted.",
    };
  }

  const password = decryptSecret(config.encryptedPassword);
  if (!password) {
    return {
      config,
      transporter: null,
      error: "Unable to decrypt stored SMTP credentials.",
    };
  }

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.username,
      pass: password,
    },
    connectionTimeout: 6000,
    greetingTimeout: 6000,
    socketTimeout: 6000,
  });

  return { config, transporter, error: null };
}

export async function sendContactNotification(payload: {
  name: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
}): Promise<SmtpDeliveryResult> {
  try {
    const { config, transporter, error } = await getActiveTransporter();
    if (!transporter || !config) {
      return { sent: false, reason: error || "SMTP not configured." };
    }

    const to = config.notifyEmail || config.fromEmail || config.username;
    if (!to) {
      return { sent: false, reason: "No notification recipient email set." };
    }

    const safeFromName = sanitizeHeaderValue(
      config.fromName || "King Solomon Foundation"
    );
    const from = config.fromEmail
      ? `"${safeFromName}" <${sanitizeHeaderValue(config.fromEmail)}>`
      : sanitizeHeaderValue(config.username);
    const safeSubject = sanitizeHeaderValue(payload.subject);

    await transporter.sendMail({
      from,
      to: sanitizeHeaderValue(to),
      replyTo: sanitizeHeaderValue(payload.email),
      subject: `[KSF Contact Inquiry] ${safeSubject}`,
      text: [
        `New inquiry submitted on King Solomon Foundation website:`,
        ``,
        `Name: ${payload.name}`,
        `Email: ${payload.email}`,
        `Phone: ${payload.phone || "Not provided"}`,
        `Subject: ${payload.subject}`,
        ``,
        `Message:`,
        payload.message,
      ].join("\n"),
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
          <div style="background: #004540; color: #ffffff; padding: 20px 24px;">
            <h2 style="margin: 0; font-size: 20px; color: #FFE175;">King Solomon Foundation (KSF)</h2>
            <p style="margin: 6px 0 0; font-size: 13px; color: #e2e8f0;">New Public Contact Inquiry</p>
          </div>
          <div style="padding: 24px; color: #15161C;">
            <p><strong>Name:</strong> ${escapeHtml(payload.name)}</p>
            <p><strong>Email:</strong> ${escapeHtml(payload.email)}</p>
            <p><strong>Phone:</strong> ${escapeHtml(payload.phone || "Not provided")}</p>
            <p><strong>Subject:</strong> ${escapeHtml(payload.subject)}</p>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
            <p style="white-space: pre-wrap; line-height: 1.6;">${escapeHtml(payload.message)}</p>
          </div>
        </div>
      `,
    });

    return { sent: true };
  } catch (err) {
    console.error("Contact notification SMTP error:", err);
    return {
      sent: false,
      reason: "Unable to deliver email notification via SMTP.",
    };
  }
}

export async function sendAdminReplyEmail(payload: {
  to: string;
  recipientName: string;
  subject: string;
  replyBody: string;
}): Promise<SmtpDeliveryResult> {
  try {
    const { config, transporter, error } = await getActiveTransporter();
    if (!transporter || !config) {
      return { sent: false, reason: error || "SMTP not configured." };
    }

    const safeFromName = sanitizeHeaderValue(
      config.fromName || "King Solomon Foundation"
    );
    const from = config.fromEmail
      ? `"${safeFromName}" <${sanitizeHeaderValue(config.fromEmail)}>`
      : sanitizeHeaderValue(config.username);
    const safeSubject = sanitizeHeaderValue(payload.subject);

    await transporter.sendMail({
      from,
      to: sanitizeHeaderValue(payload.to),
      subject: safeSubject.startsWith("Re:")
        ? safeSubject
        : `Re: ${safeSubject}`,
      text: `Dear ${payload.recipientName},\n\n${payload.replyBody}\n\nWarm regards,\nKing Solomon Foundation (KSF)\nIyara, Ijumu LGA, Kogi State`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
          <div style="background: #004540; color: #ffffff; padding: 20px 24px;">
            <h2 style="margin: 0; font-size: 20px; color: #FFE175;">King Solomon Foundation (KSF)</h2>
          </div>
          <div style="padding: 24px; color: #15161C; line-height: 1.6;">
            <p>Dear ${escapeHtml(payload.recipientName)},</p>
            <p style="white-space: pre-wrap;">${escapeHtml(payload.replyBody)}</p>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
            <p style="font-size: 13px; color: #64748b;">
              King Solomon Foundation (KSF)<br/>
              Iyara, Ijumu Local Government Area, Kogi State, Nigeria
            </p>
          </div>
        </div>
      `,
    });

    return { sent: true };
  } catch (err) {
    console.error("Admin reply SMTP error:", err);
    return {
      sent: false,
      reason: "SMTP delivery failed. Verify your mail server settings.",
    };
  }
}

export async function sendSmtpTestEmail(
  targetEmail: string
): Promise<SmtpDeliveryResult> {
  try {
    const { config, transporter, error } = await getActiveTransporter();
    if (!transporter || !config) {
      return { sent: false, reason: error || "SMTP not configured." };
    }

    await transporter.verify();

    const safeFromName = sanitizeHeaderValue(
      config.fromName || "King Solomon Foundation"
    );
    const from = config.fromEmail
      ? `"${safeFromName}" <${sanitizeHeaderValue(config.fromEmail)}>`
      : sanitizeHeaderValue(config.username);

    await transporter.sendMail({
      from,
      to: sanitizeHeaderValue(targetEmail),
      subject: "KSF Admin Panel, SMTP Test Email Successful",
      text: "Congratulations! Your King Solomon Foundation (KSF) SMTP email server configuration is active and delivering messages properly.",
    });

    return { sent: true };
  } catch (err) {
    console.error("SMTP test connection error:", err);
    return {
      sent: false,
      reason:
        "SMTP verification failed. Confirm host, port, TLS mode, and credentials.",
    };
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
