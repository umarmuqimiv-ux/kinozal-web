import { requireAdminPage } from "@/lib/admin";
import { db } from "@/lib/db";
import { MovieAdminForm } from "@/components/admin/movie-admin-form";

export const dynamic = "force-dynamic";

export default async function AdminMoviesPage() {
  await requireAdminPage();
  const collections = await db.collection.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
  return <MovieAdminForm collections={collections} />;
}
