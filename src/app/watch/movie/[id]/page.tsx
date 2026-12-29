import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { VideoPlayer } from "@/components/video-player";
import { FavoriteButton } from "@/components/favorite-button";

type Params = { params: Promise<{ id: string }> };

export default async function MovieWatchPage({ params }: Params) {
  const session = await getSession();
  if (!session) redirect("/register");
  const { id } = await params;
  const [movie, progress, favorite] = await Promise.all([
    db.movie.findUnique({ where: { id } }),
    db.watchProgress.findUnique({
      where: { userId_movieId: { userId: session.user.id, movieId: id } },
    }),
    db.favorite.findUnique({
      where: { userId_movieId: { userId: session.user.id, movieId: id } },
    }),
  ]);
  if (!movie) redirect("/");

  return (
    <main className="watch-page">
      <h1>{movie.title}</h1>
      <VideoPlayer
        videoKey={movie.videoKey}
        subtitleKey={movie.subtitleKey ?? undefined}
        initialPosition={progress?.positionSeconds ?? 0}
        movieId={movie.id}
      />
      <div className="watch-details">
        <p>{movie.description}</p>
        <FavoriteButton type="movie" id={movie.id} initial={Boolean(favorite)} />
      </div>
    </main>
  );
}
