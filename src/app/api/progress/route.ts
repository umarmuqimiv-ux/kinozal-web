import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { errorResponse, okResponse } from "@/lib/api";
import { getSession } from "@/lib/session";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return errorResponse("Kirish talab qilinadi", 401);
  const body = (await request.json()) as {
    movieId?: string;
    episodeId?: string;
    positionSeconds?: number;
    durationSeconds?: number;
  };
  if (
    Boolean(body.movieId) === Boolean(body.episodeId) ||
    !Number.isFinite(body.positionSeconds) ||
    !Number.isFinite(body.durationSeconds) ||
    (body.durationSeconds ?? 0) <= 0
  ) {
    return errorResponse("Progress ma'lumotlari noto'g'ri");
  }
  const position = Math.max(0, body.positionSeconds as number);
  const duration = body.durationSeconds as number;
  const completed = position / duration >= 0.9;
  await db.watchProgress.upsert({
    where: body.movieId
      ? { userId_movieId: { userId: session.user.id, movieId: body.movieId } }
      : { userId_episodeId: { userId: session.user.id, episodeId: body.episodeId as string } },
    create: {
      userId: session.user.id,
      movieId: body.movieId,
      episodeId: body.episodeId,
      positionSeconds: position,
      durationSeconds: duration,
      completed,
    },
    update: {
      positionSeconds: position,
      durationSeconds: duration,
      completed,
    },
  });
  return okResponse({ ok: true });
}
