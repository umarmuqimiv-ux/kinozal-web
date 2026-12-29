import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { errorResponse, okResponse } from "@/lib/api";
import { db } from "@/lib/db";
import { movieSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return errorResponse("Admin ruxsati talab qilinadi", 403);
  }

  const parsed = movieSchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message ?? "Ma'lumot noto'g'ri");
  }
  const { collectionIds = [], ...data } = parsed.data;
  const movie = await db.movie.create({
    data: {
      ...data,
      collections: {
        create: collectionIds.map((collectionId) => ({ collectionId })),
      },
    },
  });
  return okResponse({ id: movie.id }, 201);
}
