import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { VideoPlayer } from "@/components/video-player";
import { FavoriteButton } from "@/components/favorite-button";

type Params = { params: Promise<{ id: string }> };

export default async function EpisodeWatchPage({ params }: Params) {
  const session = await getSession();
  if (!session) redirect("/register");
  const { id } = await params;
  const episode = await db.episode.findUnique({
    where: { id },
    include: {
      season: {
        include: {
          series: {
            select: { id: true, title: true, description: true },
          },
        },
      },
    },
  });
  if (!episode) redirect("/");
  const [progress, favorite, seasons] = await Promise.all([
    db.watchProgress.findUnique({
      where: { userId_episodeId: { userId: session.user.id, episodeId: id } },
    }),
    db.favorite.findUnique({
      where: {
        userId_seriesId: {
          userId: session.user.id,
          seriesId: episode.season.series.id,
        },
      },
    }),
    db.season.findMany({
      where: { seriesId: episode.season.series.id },
      orderBy: { number: "asc" },
      include: {
        episodes: {
          orderBy: { number: "asc" },
          select: { id: true },
        },
      },
    }),
  ]);
  const flatIds = seasons.flatMap((season) => season.episodes.map((item) => item.id));
  const nextId = flatIds[flatIds.indexOf(id) + 1];

  return (
    <main className="watch-page">
      <h1>{episode.season.series.title} — {episode.season.number}-fasl, {episode.number}-qism</h1>
      <VideoPlayer
        videoKey={episode.videoKey}
        subtitleKey={episode.subtitleKey ?? undefined}
        initialPosition={progress?.positionSeconds ?? 0}
        episodeId={episode.id}
        nextEpisodeHref={nextId ? `/watch/episode/${nextId}` : undefined}
      />
      <div className="watch-details">
        <p>{episode.description ?? episode.season.series.description}</p>
        <FavoriteButton
          type="series"
          id={episode.season.series.id}
          initial={Boolean(favorite)}
        />
      </div>
    </main>
  );
}
