import { Prisma } from "@prisma/client";
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { errorResponse, okResponse } from "@/lib/api";
import { getSession } from "@/lib/session";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return errorResponse("Kirish talab qilinadi", 401);
  const body = (await request.json()) as { movieId?: string; episodeId?: string };
  if (Boolean(body.movieId) === Boolean(body.episodeId)) {
    return errorResponse("Film yoki qism tanlang");
  }
  const day = new Date().toISOString().slice(0, 10);
  try {
    if (body.movieId) {
      await db.viewEvent.create({
        data: { userId: session.user.id, movieId: body.movieId, day },
      });
    } else {
      const episode = await db.episode.findUnique({
        where: { id: body.episodeId as string },
        select: { season: { select: { seriesId: true } } },
      });
      if (!episode) return errorResponse("Qism topilmadi", 404);
      await db.viewEvent.create({
        data: {
          userId: session.user.id,
          episodeId: body.episodeId,
          seriesId: episode.season.seriesId,
          day,
        },
      });
    }
    return okResponse({ counted: true });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return okResponse({ counted: false });
    }
    throw error;
  }
}
