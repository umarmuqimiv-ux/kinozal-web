import { requireAdminPage } from "@/lib/admin";
import { db } from "@/lib/db";
import { SeriesAdminForm } from "@/components/admin/series-admin-form";

export const dynamic = "force-dynamic";

export default async function AdminSeriesPage() {
  await requireAdminPage();
  const [series, collections] = await Promise.all([
    db.series.findMany({
      orderBy: { title: "asc" },
      select: {
        id: true,
        title: true,
        seasons: {
          orderBy: { number: "asc" },
          select: {
            id: true,
            number: true,
            title: true,
            episodes: {
              orderBy: { number: "asc" },
              select: { id: true, number: true, title: true },
            },
          },
        },
      },
    }),
    db.collection.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);
  return <SeriesAdminForm series={series} collections={collections} />;
}
