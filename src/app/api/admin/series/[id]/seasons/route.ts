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
  const body = (await request.json()) as { number?: number; title?: string };
  if (!Number.isInteger(body.number) || (body.number ?? 0) < 1) {
    return errorResponse("Fasl raqami noto'g'ri");
  }
  const season = await db.season.create({
    data: { seriesId: id, number: body.number as number, title: body.title },
  });
  return okResponse({ id: season.id }, 201);
}
