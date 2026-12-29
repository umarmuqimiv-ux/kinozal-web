import { requireAdminPage } from "@/lib/admin";
import { db } from "@/lib/db";
import { ContentManager } from "@/components/admin/content-manager";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  await requireAdminPage();
  const [movies, series] = await Promise.all([
    db.movie.findMany({
      orderBy: { title: "asc" },
      select: {
        id: true,
        title: true,
        originalTitle: true,
        aliases: true,
        year: true,
        description: true,
        rating: true,
        featured: true,
      },
    }),
    db.series.findMany({
      orderBy: { title: "asc" },
      select: {
        id: true,
        title: true,
        originalTitle: true,
        aliases: true,
        year: true,
        description: true,
        rating: true,
        featured: true,
      },
    }),
  ]);
  return <ContentManager movies={movies} series={series} />;
}
