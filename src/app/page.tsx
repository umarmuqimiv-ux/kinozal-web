import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { HeroCarousel } from "@/components/hero-carousel";
import { MediaCard } from "@/components/media-card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getSession();
  if (!session) redirect("/register");

  const isAdmin =
    session.user.role === "ADMIN" &&
    process.env.ADMIN_EMAIL?.trim().toLowerCase() === session.user.email.toLowerCase();

  let movies: Array<{ id: string; title: string; posterKey: string; year: number; rating: number; genres: string[] }> = [];
  let series: Array<{ id: string; title: string; posterKey: string; year: number; rating: number; genres: string[] }> = [];
  let collections: Array<{ id: string; name: string; coverKey: string }> = [];
  let featuredMovies: Array<{ id: string; title: string; description: string; backdropKey: string }> = [];
  let featuredSeries: Array<{ id: string; title: string; description: string; backdropKey: string }> = [];
  let movieViewGroups: Array<{ movieId: string | null; _count: { _all: number } }> = [];
  let episodeViewGroups: Array<{ episodeId: string | null; _count: { _all: number } }> = [];
  let progress: Array<{
    positionSeconds: number;
    durationSeconds: number;
    movie: { id: string; title: string; posterKey: string } | null;
    episode: {
      id: string;
      number: number;
      season: {
        number: number;
        series: { id: string; title: string; posterKey: string };
      };
    } | null;
  }> = [];
  let dbReady = true;

  try {
    [movies, series, collections, movieViewGroups, episodeViewGroups, featuredMovies, featuredSeries, progress] =
      await Promise.all([
        db.movie.findMany({
          take: 12,
          orderBy: { createdAt: "desc" },
          select: { id: true, title: true, posterKey: true, year: true, rating: true, genres: true },
        }),
        db.series.findMany({
          take: 12,
          orderBy: { createdAt: "desc" },
          select: { id: true, title: true, posterKey: true, year: true, rating: true, genres: true },
        }),
        db.collection.findMany({
          take: 10,
          orderBy: { createdAt: "desc" },
          select: { id: true, name: true, coverKey: true },
        }),
        db.viewEvent.groupBy({
          by: ["movieId"],
          where: { movieId: { not: null } },
          _count: { _all: true },
          orderBy: { _count: { movieId: "desc" } },
          take: 5,
        }),
        db.viewEvent.groupBy({
          by: ["episodeId"],
          where: { episodeId: { not: null } },
          _count: { _all: true },
          orderBy: { _count: { episodeId: "desc" } },
          take: 5,
        }),
        db.movie.findMany({
          where: { featured: true },
          take: 5,
          select: { id: true, title: true, description: true, backdropKey: true },
        }),
        db.series.findMany({
          where: { featured: true },
          take: 5,
          select: { id: true, title: true, description: true, backdropKey: true },
        }),
        db.watchProgress.findMany({
          where: { userId: session.user.id, completed: false },
          orderBy: { updatedAt: "desc" },
          take: 12,
          select: {
            positionSeconds: true,
            durationSeconds: true,
            movie: { select: { id: true, title: true, posterKey: true } },
            episode: {
              select: {
                id: true,
                number: true,
                season: {
                  select: {
                    number: true,
                    series: { select: { id: true, title: true, posterKey: true } },
                  },
                },
              },
            },
          },
        }),
      ]);
  } catch {
    dbReady = false;
  }

  if (!dbReady) {
    return (
      <main>
        <section className="setup-state">
          <div>
            <p>Ma&apos;lumotlar bazasi ulanmagan</p>
            <h1>KinoZal tayyorlanmoqda</h1>
            <span>
              <code>DATABASE_URL</code> ni haqiqiy PostgreSQL manziliga ulang va serverni qayta ishga tushiring.
            </span>
          </div>
        </section>
      </main>
    );
  }

  const hasAnyContent = movies.length > 0 || series.length > 0;
  if (!hasAnyContent) {
    return (
      <main>
        <section className="setup-state">
          <div>
            <p>KinoZal</p>
            <h1>Hozircha kino qo&apos;shilmagan</h1>
            <span>Tez orada bu yerda eng sara filmlar va seriallar paydo bo&apos;ladi.</span>
            {isAdmin && (
              <div className="setup-actions">
                <Link href="/admin/movies">Kino qo&apos;shish</Link>
              </div>
            )}
          </div>
        </section>
      </main>
    );
  }

  const topMovieIds = movieViewGroups.map((g) => g.movieId).filter((id): id is string => Boolean(id));
  const topEpisodeIds = episodeViewGroups.map((g) => g.episodeId).filter((id): id is string => Boolean(id));

  const [topMovies, topEpisodes] = await Promise.all([
    topMovieIds.length
      ? db.movie.findMany({
          where: { id: { in: topMovieIds } },
          select: { id: true, title: true, description: true, backdropKey: true },
        })
      : Promise.resolve([]),
    topEpisodeIds.length
      ? db.episode.findMany({
          where: { id: { in: topEpisodeIds } },
          select: {
            id: true,
            season: {
              select: {
                series: {
                  select: { id: true, title: true, description: true, backdropKey: true },
                },
              },
            },
          },
        })
      : Promise.resolve([]),
  ]);

  const heroItems = [
    ...topMovies.map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      backdropKey: item.backdropKey,
      href: `/watch/movie/${item.id}`,
    })),
    ...topEpisodes.map((item) => ({
      id: item.season.series.id,
      title: item.season.series.title,
      description: item.season.series.description,
      backdropKey: item.season.series.backdropKey,
      href: `/series/${item.season.series.id}`,
    })),
  ].filter(
    (item, index, list) =>
      list.findIndex((other) => other.id === item.id) === index,
  );

  if (heroItems.length < 5) {
    heroItems.push(
      ...featuredMovies.map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        backdropKey: item.backdropKey,
        href: `/watch/movie/${item.id}`,
      })),
      ...featuredSeries.map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        backdropKey: item.backdropKey,
        href: `/series/${item.id}`,
      })),
    );
  }
  const uniqueHeroItems = heroItems
    .filter((item, index, list) => list.findIndex((other) => other.id === item.id) === index)
    .slice(0, 5);

  const seriesProgressLabels = new Map<string, string>();
  const continueItems = progress.flatMap((item) => {
    if (item.movie) {
      return [{
        href: `/watch/movie/${item.movie.id}`,
        title: item.movie.title,
        posterKey: item.movie.posterKey,
        progress: Math.round((item.positionSeconds / item.durationSeconds) * 100),
      }];
    }
    if (item.episode) {
      const s = item.episode.season.series;
      seriesProgressLabels.set(
        s.id,
        `Davom ettirish: ${item.episode.season.number}-fasl, ${item.episode.number}-qism`,
      );
      return [{
        href: `/watch/episode/${item.episode.id}`,
        title: `${s.title} — ${item.episode.season.number}-fasl, ${item.episode.number}-qism`,
        posterKey: s.posterKey,
        progress: Math.round((item.positionSeconds / item.durationSeconds) * 100),
      }];
    }
    return [];
  });

  const publicUrl = process.env.R2_PUBLIC_URL ?? "";
  const genres = [
    ...new Set([...movies, ...series].flatMap((item) => item.genres)),
  ].slice(0, 12);

  return (
    <main>
      {uniqueHeroItems.length > 0 && (
        <HeroCarousel items={uniqueHeroItems} publicUrl={publicUrl} />
      )}
      {continueItems.length > 0 && (
        <section className="content-section">
          <h2>Davom etish</h2>
          <div className="media-row">
            {continueItems.map((item) => (
              <MediaCard key={item.href} {...item} publicUrl={publicUrl} />
            ))}
          </div>
        </section>
      )}
      {movies.length > 0 && (
        <section className="content-section">
          <h2>Yangi qo&apos;shilganlar</h2>
          <div className="media-row">
            {movies.map((item) => (
              <MediaCard
                key={item.id}
                href={`/watch/movie/${item.id}`}
                title={item.title}
                posterKey={item.posterKey}
                year={item.year}
                rating={item.rating}
                publicUrl={publicUrl}
              />
            ))}
          </div>
        </section>
      )}
      {collections.length > 0 && (
        <section className="content-section">
          <h2>Toplamlar</h2>
          <div className="media-row">
            {collections.map((item) => (
              <MediaCard
                key={item.id}
                href={`/collections/${item.id}`}
                title={item.name}
                posterKey={item.coverKey}
                publicUrl={publicUrl}
                label="Toplam"
              />
            ))}
          </div>
        </section>
      )}
      {series.length > 0 && (
        <section className="content-section">
          <h2>Seriallar</h2>
          <div className="media-row">
            {series.map((item) => (
              <MediaCard
                key={item.id}
                href={`/series/${item.id}`}
                title={item.title}
                posterKey={item.posterKey}
                year={item.year}
                rating={item.rating}
                publicUrl={publicUrl}
                label={seriesProgressLabels.get(item.id)}
              />
            ))}
          </div>
        </section>
      )}
      {genres.length > 0 && (
        <section className="content-section">
          <h2>Janrlar</h2>
          <div className="genre-row">
            {genres.map((genre) => <span key={genre}>{genre}</span>)}
          </div>
        </section>
      )}
    </main>
  );
}
