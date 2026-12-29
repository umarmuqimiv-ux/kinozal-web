import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { errorResponse, okResponse } from "@/lib/api";
import { db } from "@/lib/db";

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return errorResponse("Admin ruxsati talab qilinadi", 403);
  }
  const body = (await request.json()) as {
    type?: "movie" | "series";
    id?: string;
    featured?: boolean;
  };
  if (!body.id || !body.type || typeof body.featured !== "boolean") {
    return errorResponse("Ma'lumot noto'g'ri");
  }
  if (body.type === "movie") {
    await db.movie.update({ where: { id: body.id }, data: { featured: body.featured } });
  } else {
    await db.series.update({ where: { id: body.id }, data: { featured: body.featured } });
  }
  return okResponse({ ok: true });
}
