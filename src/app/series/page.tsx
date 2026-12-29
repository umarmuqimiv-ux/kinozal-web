import { db } from "@/lib/db";
import { MediaCard } from "@/components/media-card";

export const dynamic = "force-dynamic";

export default async function SeriesListPage() {
  const series = await db.series.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, posterKey: true, year: true, rating: true },
  });
  const publicUrl = process.env.R2_PUBLIC_URL ?? "";
  return (
    <main className="list-page">
      <h1>Seriallar</h1>
      <div className="media-grid">
        {series.map((item) => (
          <MediaCard
            key={item.id}
            href={`/series/${item.id}`}
            title={item.title}
            posterKey={item.posterKey}
            year={item.year}
            rating={item.rating}
            publicUrl={publicUrl}
          />
        ))}
      </div>
    </main>
  );
}
