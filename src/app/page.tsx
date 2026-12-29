import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { HeroCarousel } from "@/components/hero-carousel";
import { MediaCard } from "@/components/media-card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getSession();
  let movies: Array<{ id: string; title: string; posterKey: string; year: number; rating: number; genres: string[] }> = [];
  let series: Array<{ id: string; title: string; posterKey: string; year: number; rating: number; genres: string[] }> = [];
  let collections: Array<{ id: string; name: string; coverKey: string }> = [];
  let featuredMovies: Array<{ id: string; title: string; description: string; backdropKey: string }> = [];
  let featuredSeries: Array<{ id: string; title: string; description: string; backdropKey: string }> = [];
  let viewEvents: Array<{ movieId: string | null; episodeId: string | null }> = [];
  let dbReady = true;

  try {
    [movies, series, collections, viewEvents, featuredMovies, featuredSeries] =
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
      db.viewEvent.findMany({
        take: 5000,
        select: { movieId: true, episodeId: true },
      }),
      db.movie.findMany({
        where: { featured: true },
        take: 5,
        select: {
          id: true,
          title: true,
          description: true,
          backdropKey: true,
        },
      }),
      db.series.findMany({
        where: { featured: true },
        take: 5,
        select: {
          id: true,
          title: true,
          description: true,
          backdropKey: true,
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
              <code>.env.local</code> ichidagi <code>DATABASE_URL</code> ni haqiqiy Railway PostgreSQL
              manziliga almashtiring, migrationni qo&apos;llang va serverni qayta ishga tushiring.
            </span>
            <div className="setup-actions">
              <a href="/login">Kirish</a>
              <a href="/register">Ro&apos;yxatdan o&apos;tish</a>
            </div>
          </div>
        </section>
      </main>
    );
  }

  const counts = new Map<string, number>();
  for (const event of viewEvents) {
    const id = event.movieId ?? event.episodeId;
    if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  const topIds = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id]) => id);
  const [topMovies, topEpisodes] = await Promise.all([
    db.movie.findMany({
      where: { id: { in: topIds } },
      select: { id: true, title: true, description: true, backdropKey: true },
    }),
    db.episode.findMany({
      where: { id: { in: topIds } },
      select: {
        id: true,
        season: {
          select: {
            series: {
              select: {
                id: true,
                title: true,
                description: true,
                backdropKey: true,
              },
            },
          },
        },
      },
    }),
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

  let continueItems: Array<{
    href: string;
    title: string;
    posterKey: string;
    progress: number;
  }> = [];
  const seriesProgressLabels = new Map<string, string>();
  if (session) {
    const progress = await db.watchProgress.findMany({
      where: { userId: session.user.id, completed: false },
      orderBy: { updatedAt: "desc" },
      take: 12,
      include: {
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
    });
    continueItems = progress.flatMap((item) => {
      if (item.movie) {
        return [{
          href: `/watch/movie/${item.movie.id}`,
          title: item.movie.title,
          posterKey: item.movie.posterKey,
          progress: Math.round((item.positionSeconds / item.durationSeconds) * 100),
        }];
      }
      if (item.episode) {
        const series = item.episode.season.series;
        seriesProgressLabels.set(
          series.id,
          `Davom ettirish: ${item.episode.season.number}-fasl, ${item.episode.number}-qism`,
        );
        return [{
          href: `/watch/episode/${item.episode.id}`,
          title: `${series.title} — ${item.episode.season.number}-fasl, ${item.episode.number}-qism`,
          posterKey: series.posterKey,
          progress: Math.round((item.positionSeconds / item.durationSeconds) * 100),
        }];
      }
      return [];
    });
  }

  const publicUrl = process.env.R2_PUBLIC_URL ?? "";
  const genres = [
    ...new Set(
      [...movies, ...series].flatMap((item) => item.genres),
    ),
  ].slice(0, 12);

  return (
    <main>
      <HeroCarousel items={uniqueHeroItems} publicUrl={publicUrl} />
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
      <section className="content-section">
        <h2>Janrlar</h2>
        <div className="genre-row">
          {genres.map((genre) => <span key={genre}>{genre}</span>)}
        </div>
      </section>
    </main>
  );
}
