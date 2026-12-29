import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { errorResponse, okResponse } from "@/lib/api";
import { db } from "@/lib/db";
import { deleteR2Object } from "@/lib/r2";
import { movieSchema } from "@/lib/validation";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    await requireAdmin();
  } catch {
    return errorResponse("Admin ruxsati talab qilinadi", 403);
  }
  const { id } = await params;
  const parsed = movieSchema.partial().safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message ?? "Ma'lumot noto'g'ri");
  }
  const { collectionIds, ...data } = parsed.data;
  await db.$transaction(async (tx) => {
    await tx.movie.update({ where: { id }, data });
    if (collectionIds) {
      await tx.collectionTitle.deleteMany({ where: { movieId: id } });
      await tx.collectionTitle.createMany({
        data: collectionIds.map((collectionId) => ({ collectionId, movieId: id })),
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
  const movie = await db.movie.findUnique({ where: { id } });
  if (!movie) return errorResponse("Film topilmadi", 404);
  const keys = [
    movie.videoKey,
    movie.posterKey,
    movie.backdropKey,
    movie.trailerKey,
    movie.subtitleKey,
  ].filter((key): key is string => Boolean(key));
  await Promise.all(keys.map(deleteR2Object));
  await db.movie.delete({ where: { id } });
  return okResponse({ ok: true });
}
