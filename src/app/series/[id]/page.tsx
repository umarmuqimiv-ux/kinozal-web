import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { SeriesDetails } from "@/components/series-details";

type Params = { params: Promise<{ id: string }> };

export default async function SeriesPage({ params }: Params) {
  const session = await getSession();
  if (!session) redirect("/register");
  const { id } = await params;
  const series = await db.series.findUnique({
    where: { id },
    include: {
      seasons: {
        orderBy: { number: "asc" },
        include: {
          episodes: {
            orderBy: { number: "asc" },
            select: {
              id: true,
              number: true,
              title: true,
              duration: true,
              thumbnailKey: true,
            },
          },
        },
      },
    },
  });
  if (!series) redirect("/series");
  const episodeIds = series.seasons.flatMap((season) =>
    season.episodes.map((episode) => episode.id),
  );
  const progress = session
    ? await db.watchProgress.findMany({
        where: {
          userId: session.user.id,
          episodeId: { in: episodeIds },
        },
        select: {
          episodeId: true,
          positionSeconds: true,
          durationSeconds: true,
          completed: true,
        },
      })
    : [];

  return (
    <SeriesDetails
      series={series}
      progress={progress as Array<{
        episodeId: string;
        positionSeconds: number;
        durationSeconds: number;
        completed: boolean;
      }>}
      publicUrl={process.env.R2_PUBLIC_URL ?? ""}
    />
  );
}
