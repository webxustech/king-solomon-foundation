import { NextResponse } from "next/server";
import { z } from "zod";
import { recordAuditLog, requireAdminApi } from "@/lib/auth";
import { sendSmtpTestEmail } from "@/lib/smtp";

const testSchema = z.object({
  targetEmail: z
    .string()
    .trim()
    .email("Enter a valid recipient email for the test.")
    .max(180),
});

export async function POST(req: Request) {
  const auth = await requireAdminApi({ allowedRoles: ["SUPER_ADMIN"] });
  if ("response" in auth) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON payload." },
      { status: 400 }
    );
  }

  const parsed = testSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid email." },
      { status: 400 }
    );
  }

  const result = await sendSmtpTestEmail(parsed.data.targetEmail);
  await recordAuditLog({
    adminUserId: auth.admin.id,
    action: result.sent ? "SMTP_TEST_SUCCESS" : "SMTP_TEST_FAILED",
    details: result.sent
      ? `Test email delivered to ${parsed.data.targetEmail}`
      : "SMTP test delivery failed.",
  });

  if (!result.sent) {
    return NextResponse.json(
      { error: result.reason || "SMTP test failed." },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    message: `Test email successfully delivered to ${parsed.data.targetEmail}.`,
  });
}
