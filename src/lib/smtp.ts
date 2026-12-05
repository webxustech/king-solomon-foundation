import nodemailer from "nodemailer";
import { prisma } from "./prisma";
import { decryptSecret } from "./crypto";

export interface SmtpDeliveryResult {
  sent: boolean;
  reason?: string;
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

  const password = decryptSecret(config.encryptedPassword);
  if (!password) {
    return {
      config,
      transporter: null,
      error: "Unable to decrypt stored SMTP password. Check APP_ENCRYPTION_KEY.",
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

    const from = config.fromEmail
      ? `"${config.fromName || "King Solomon Foundation"}" <${config.fromEmail}>`
      : config.username;

    await transporter.sendMail({
      from,
      to,
      replyTo: payload.email,
      subject: `[KSF Contact Inquiry] ${payload.subject}`,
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
    return {
      sent: false,
      reason: err instanceof Error ? err.message : "Failed to send SMTP email.",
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

    const from = config.fromEmail
      ? `"${config.fromName || "King Solomon Foundation"}" <${config.fromEmail}>`
      : config.username;

    await transporter.sendMail({
      from,
      to: payload.to,
      subject: payload.subject.startsWith("Re:")
        ? payload.subject
        : `Re: ${payload.subject}`,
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
    return {
      sent: false,
      reason: err instanceof Error ? err.message : "Failed to send reply.",
    };
  }
}

export async function sendSmtpTestEmail(targetEmail: string): Promise<SmtpDeliveryResult> {
  try {
    const { config, transporter, error } = await getActiveTransporter();
    if (!transporter || !config) {
      return { sent: false, reason: error || "SMTP not configured." };
    }

    await transporter.verify();

    const from = config.fromEmail
      ? `"${config.fromName || "King Solomon Foundation"}" <${config.fromEmail}>`
      : config.username;

    await transporter.sendMail({
      from,
      to: targetEmail,
      subject: "KSF Admin Panel, SMTP Test Email Successful",
      text: "Congratulations! Your King Solomon Foundation (KSF) SMTP email server configuration is active and delivering messages properly.",
    });

    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      reason: err instanceof Error ? err.message : "SMTP verification failed.",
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
