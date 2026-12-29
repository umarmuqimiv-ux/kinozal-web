import { requireAdminPage } from "@/lib/admin";
import { db } from "@/lib/db";
import { CollectionManager } from "@/components/admin/collection-manager";

export const dynamic = "force-dynamic";

export default async function AdminCollectionsPage() {
  await requireAdminPage();
  const [collections, movies, series] = await Promise.all([
    db.collection.findMany({
      orderBy: { name: "asc" },
      include: {
        titles: {
          include: {
            movie: { select: { id: true, title: true } },
            series: { select: { id: true, title: true } },
          },
        },
      },
    }),
    db.movie.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } }),
    db.series.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } }),
  ]);
  return <CollectionManager collections={collections} movies={movies} series={series} />;
}
