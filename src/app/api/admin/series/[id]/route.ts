import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { errorResponse, okResponse } from "@/lib/api";
import { db } from "@/lib/db";
import { deleteR2Object } from "@/lib/r2";
import { seriesSchema } from "@/lib/validation";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    await requireAdmin();
  } catch {
    return errorResponse("Admin ruxsati talab qilinadi", 403);
  }
  const { id } = await params;
  const parsed = seriesSchema.partial().safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message ?? "Ma'lumot noto'g'ri");
  }
  const { collectionIds, ...data } = parsed.data;
  await db.$transaction(async (tx) => {
    await tx.series.update({ where: { id }, data });
    if (collectionIds) {
      await tx.collectionTitle.deleteMany({ where: { seriesId: id } });
      await tx.collectionTitle.createMany({
        data: collectionIds.map((collectionId) => ({ collectionId, seriesId: id })),
      });
    }
  });
  return okResponse({ ok: true });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    await requireAdmin();
  } catch {
    return errorResponse("Admin ruxsati talab qilinadi", 403);
  }
  const { id } = await params;
  const series = await db.series.findUnique({
    where: { id },
    include: { seasons: { include: { episodes: true } } },
  });
  if (!series) return errorResponse("Serial topilmadi", 404);
  const episodeKeys = series.seasons.flatMap((season) =>
    season.episodes.flatMap((episode) =>
      [episode.videoKey, episode.thumbnailKey, episode.subtitleKey].filter(
        (key): key is string => Boolean(key),
      ),
    ),
  );
  const keys = [
    series.posterKey,
    series.backdropKey,
    series.trailerKey,
    ...episodeKeys,
  ].filter((key): key is string => Boolean(key));
  await Promise.all(keys.map(deleteR2Object));
  await db.series.delete({ where: { id } });
  return okResponse({ ok: true });
}
