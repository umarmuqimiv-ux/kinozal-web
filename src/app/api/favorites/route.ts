import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { errorResponse, okResponse } from "@/lib/api";
import { getSession } from "@/lib/session";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return errorResponse("Kirish talab qilinadi", 401);
  const body = (await request.json()) as { movieId?: string; seriesId?: string };
  if (Boolean(body.movieId) === Boolean(body.seriesId)) {
    return errorResponse("Film yoki serial tanlang");
  }
  await db.favorite.create({
    data: {
      userId: session.user.id,
      movieId: body.movieId,
      seriesId: body.seriesId,
    },
  });
  return okResponse({ ok: true }, 201);
}

export async function DELETE(request: NextRequest) {
  const session = await getSession();
  if (!session) return errorResponse("Kirish talab qilinadi", 401);
  const body = (await request.json()) as { movieId?: string; seriesId?: string };
  await db.favorite.deleteMany({
    where: {
      userId: session.user.id,
      ...(body.movieId ? { movieId: body.movieId } : { seriesId: body.seriesId }),
    },
  });
  return okResponse({ ok: true });
}
