import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { MediaCard } from "@/components/media-card";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const session = await getSession();
  if (!session) redirect("/register");
  const history = await db.watchProgress.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    include: {
      movie: { select: { id: true, title: true, posterKey: true, year: true, rating: true } },
      episode: {
        select: {
          id: true,
          number: true,
          season: {
            select: {
              number: true,
              series: { select: { id: true, title: true, posterKey: true, year: true, rating: true } },
            },
          },
        },
      },
    },
  });
  const publicUrl = process.env.R2_PUBLIC_URL ?? "";
  return (
    <main className="list-page">
      <h1>Ko&apos;rish tarixi</h1>
      <div className="media-grid">
        {history.map((item) => {
          const progress = Math.round((item.positionSeconds / item.durationSeconds) * 100);
          if (item.movie) {
            return (
              <MediaCard
                key={`movie-${item.movie.id}`}
                href={`/watch/movie/${item.movie.id}`}
                title={item.movie.title}
                posterKey={item.movie.posterKey}
                year={item.movie.year}
                rating={item.movie.rating}
                progress={progress}
                publicUrl={publicUrl}
              />
            );
          }
          if (item.episode) {
            const series = item.episode.season.series;
            return (
              <MediaCard
                key={`episode-${item.episode.id}`}
                href={`/watch/episode/${item.episode.id}`}
                title={`${series.title} — ${item.episode.season.number}-fasl, ${item.episode.number}-qism`}
                posterKey={series.posterKey}
                year={series.year}
                rating={series.rating}
                progress={progress}
                publicUrl={publicUrl}
              />
            );
          }
          return null;
        })}
      </div>
    </main>
  );
}
