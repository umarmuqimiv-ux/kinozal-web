import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { errorResponse, okResponse } from "@/lib/api";
import { db } from "@/lib/db";
import { deleteR2Object } from "@/lib/r2";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    await requireAdmin();
  } catch {
    return errorResponse("Admin ruxsati talab qilinadi", 403);
  }
  const { id } = await params;
  const season = await db.season.findUnique({
    where: { id },
    include: { episodes: true },
  });
  if (!season) return errorResponse("Fasl topilmadi", 404);
  const keys = season.episodes.flatMap((episode) =>
    [episode.videoKey, episode.thumbnailKey, episode.subtitleKey].filter(
      (key): key is string => Boolean(key),
    ),
  );
  await Promise.all(keys.map(deleteR2Object));
  await db.season.delete({ where: { id } });
  return okResponse({ ok: true });
}
