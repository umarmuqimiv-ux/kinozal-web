import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { MediaCard } from "@/components/media-card";

type Params = { params: Promise<{ id: string }> };

export default async function CollectionPage({ params }: Params) {
  const session = await getSession();
  if (!session) redirect("/register");
  const { id } = await params;
  const collection = await db.collection.findUnique({
    where: { id },
    include: {
      titles: {
        include: {
          movie: {
            select: { id: true, title: true, posterKey: true, year: true, rating: true },
          },
          series: {
            select: { id: true, title: true, posterKey: true, year: true, rating: true },
          },
        },
      },
    },
  });
  if (!collection) redirect("/collections");
  const publicUrl = process.env.R2_PUBLIC_URL ?? "";
  return (
    <main className="list-page">
      <h1>{collection.name}</h1>
      <div className="media-grid">
        {collection.titles.map((title) =>
          title.movie ? (
            <MediaCard
              key={`movie-${title.movie.id}`}
              href={`/watch/movie/${title.movie.id}`}
              title={title.movie.title}
              posterKey={title.movie.posterKey}
              year={title.movie.year}
              rating={title.movie.rating}
              publicUrl={publicUrl}
            />
          ) : title.series ? (
            <MediaCard
              key={`series-${title.series.id}`}
              href={`/series/${title.series.id}`}
              title={title.series.title}
              posterKey={title.series.posterKey}
              year={title.series.year}
              rating={title.series.rating}
              publicUrl={publicUrl}
            />
          ) : null,
        )}
      </div>
    </main>
  );
}
