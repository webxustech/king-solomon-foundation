import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  let unreadCount = 0;
  try {
    unreadCount = await prisma.contactMessage.count({
      where: { status: "UNREAD" },
    });
  } catch {
    unreadCount = 0;
  }

  return (
    <AdminShell admin={admin} unreadCount={unreadCount}>
      {children}
    </AdminShell>
  );
}
