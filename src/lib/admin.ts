import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export class AdminForbiddenError extends Error {
  constructor() {
    super("Admin ruxsati talab qilinadi");
    this.name = "AdminForbiddenError";
  }
}

export async function requireAdmin() {
  const session = await getSession();
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (
    !session ||
    !adminEmail ||
    session.user.role !== "ADMIN" ||
    session.user.email.toLowerCase() !== adminEmail
  ) {
    throw new AdminForbiddenError();
  }
  return session;
}

export async function requireAdminPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (
    !adminEmail ||
    session.user.role !== "ADMIN" ||
    session.user.email.toLowerCase() !== adminEmail
  ) {
    redirect("/");
  }
  return session;
}
