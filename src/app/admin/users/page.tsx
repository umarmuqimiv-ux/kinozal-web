import { requireAdminPage } from "@/lib/admin";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await requireAdminPage();
  const users = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });
  return (
    <div>
      <h1>Foydalanuvchilar</h1>
      <div className="admin-table">
        <table>
          <thead><tr><th>Email</th><th>Ism</th><th>Rol</th><th>Ro&apos;yxatdan o&apos;tgan</th></tr></thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.email}</td>
                <td>{user.name ?? "-"}</td>
                <td>{user.role}</td>
                <td>{user.createdAt.toLocaleDateString("uz-UZ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
