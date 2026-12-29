import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { errorResponse, okResponse } from "@/lib/api";
import { db } from "@/lib/db";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Params) {
  try {
    await requireAdmin();
  } catch {
    return errorResponse("Admin ruxsati talab qilinadi", 403);
  }
  const { id } = await params;
  const body = (await request.json()) as { movieId?: string; seriesId?: string };
  if (Boolean(body.movieId) === Boolean(body.seriesId)) {
    return errorResponse("Film yoki serial tanlang");
  }
  await db.collectionTitle.create({
    data: {
      collectionId: id,
      movieId: body.movieId,
      seriesId: body.seriesId,
    },
  });
  return okResponse({ ok: true }, 201);
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    await requireAdmin();
  } catch {
    return errorResponse("Admin ruxsati talab qilinadi", 403);
  }
  const { id } = await params;
  const body = (await request.json()) as { movieId?: string; seriesId?: string };
  if (Boolean(body.movieId) === Boolean(body.seriesId)) {
    return errorResponse("Film yoki serial tanlang");
  }
  await db.collectionTitle.deleteMany({
    where: {
      collectionId: id,
      ...(body.movieId ? { movieId: body.movieId } : { seriesId: body.seriesId }),
    },
  });
  return okResponse({ ok: true });
}
