import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { errorResponse, okResponse } from "@/lib/api";
import { db } from "@/lib/db";
import { deleteR2Object } from "@/lib/r2";
import { episodeSchema } from "@/lib/validation";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    await requireAdmin();
  } catch {
    return errorResponse("Admin ruxsati talab qilinadi", 403);
  }
  const { id } = await params;
  const parsed = episodeSchema.partial().safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message ?? "Ma'lumot noto'g'ri");
  }
  await db.episode.update({ where: { id }, data: parsed.data });
  return okResponse({ ok: true });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    await requireAdmin();
  } catch {
    return errorResponse("Admin ruxsati talab qilinadi", 403);
  }
  const { id } = await params;
  const episode = await db.episode.findUnique({ where: { id } });
  if (!episode) return errorResponse("Qism topilmadi", 404);
  const keys = [episode.videoKey, episode.thumbnailKey, episode.subtitleKey].filter(
    (key): key is string => Boolean(key),
  );
  await Promise.all(keys.map(deleteR2Object));
  await db.episode.delete({ where: { id } });
  return okResponse({ ok: true });
}
