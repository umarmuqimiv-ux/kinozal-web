import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { errorResponse, okResponse } from "@/lib/api";
import { db } from "@/lib/db";
import { episodeSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return errorResponse("Admin ruxsati talab qilinadi", 403);
  }
  const parsed = episodeSchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message ?? "Ma'lumot noto'g'ri");
  }
  const episode = await db.episode.create({ data: parsed.data });
  return okResponse({ id: episode.id }, 201);
}
