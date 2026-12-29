import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { MediaCard } from "@/components/media-card";

export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const session = await getSession();
  if (!session) redirect("/register");
  const favorites = await db.favorite.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      movie: { select: { id: true, title: true, posterKey: true, year: true, rating: true } },
      series: { select: { id: true, title: true, posterKey: true, year: true, rating: true } },
    },
  });
  const publicUrl = process.env.R2_PUBLIC_URL ?? "";
  return (
    <main className="list-page">
      <h1>Saralanganlar</h1>
      <div className="media-grid">
        {favorites.map((item) =>
          item.movie ? (
            <MediaCard
              key={`movie-${item.movie.id}`}
              href={`/watch/movie/${item.movie.id}`}
              title={item.movie.title}
              posterKey={item.movie.posterKey}
              year={item.movie.year}
              rating={item.movie.rating}
              publicUrl={publicUrl}
            />
          ) : item.series ? (
            <MediaCard
              key={`series-${item.series.id}`}
              href={`/series/${item.series.id}`}
              title={item.series.title}
              posterKey={item.series.posterKey}
              year={item.series.year}
              rating={item.series.rating}
              publicUrl={publicUrl}
            />
          ) : null,
        )}
      </div>
    </main>
  );
}
