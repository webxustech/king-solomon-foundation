import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contactInquirySchema } from "@/lib/validators";
import { getClientIp } from "@/lib/auth";
import { sendContactNotification } from "@/lib/smtp";

const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 6;

async function isRateLimited(ip: string): Promise<boolean> {
  try {
    const windowStart = new Date(Date.now() - RATE_WINDOW_MS);
    const recentCount = await prisma.contactMessage.count({
      where: {
        ipAddress: ip,
        createdAt: { gte: windowStart },
      },
    });
    return recentCount >= MAX_PER_WINDOW;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  try {
    const ip = await getClientIp();
    if (await isRateLimited(ip)) {
      return NextResponse.json(
        {
          error:
            "Too many messages sent recently. Please try again in a few minutes.",
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = contactInquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid inquiry data." },
        { status: 400 }
      );
    }

    const { name, email, phone, subject, message } = parsed.data;

    const saved = await prisma.contactMessage.create({
      data: {
        name,
        email,
        phone: phone || null,
        subject,
        message,
        ipAddress: ip,
        status: "UNREAD",
      },
    });

    const mailResult = await sendContactNotification({
      name,
      email,
      phone,
      subject,
      message,
    });

    return NextResponse.json(
      {
        ok: true,
        id: saved.id,
        emailForwarded: mailResult.sent,
        message:
          "Thank you for contacting the King Solomon Foundation. Your message has been received by our secretariat in Iyara.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Contact POST error:", err);
    return NextResponse.json(
      {
        error:
          "Unable to save your message right now. Please try again shortly.",
      },
      { status: 500 }
    );
  }
}
