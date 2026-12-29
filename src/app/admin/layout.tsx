import Link from "next/link";
import { ReactNode } from "react";
import { requireAdminPage } from "@/lib/admin";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdminPage();
  return (
    <main className="admin-shell">
      <aside className="admin-nav">
        <Link href="/admin" className="admin-logo">KinoZal Admin</Link>
        <nav>
          <Link href="/admin">Dashboard</Link>
          <Link href="/admin/movies">Film qo&apos;shish</Link>
          <Link href="/admin/series">Seriallar</Link>
          <Link href="/admin/collections">Toplamlar</Link>
          <Link href="/admin/content">Kontent</Link>
          <Link href="/admin/users">Foydalanuvchilar</Link>
        </nav>
      </aside>
      <section className="admin-content">{children}</section>
    </main>
  );
}
