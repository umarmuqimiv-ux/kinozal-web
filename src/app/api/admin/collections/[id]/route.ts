import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { errorResponse, okResponse } from "@/lib/api";
import { db } from "@/lib/db";
import { deleteR2Object } from "@/lib/r2";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    await requireAdmin();
  } catch {
    return errorResponse("Admin ruxsati talab qilinadi", 403);
  }
  const { id } = await params;
  const body = (await request.json()) as { name?: string; coverKey?: string };
  const data: { name?: string; coverKey?: string } = {};
  if (body.name?.trim()) data.name = body.name.trim();
  if (body.coverKey) data.coverKey = body.coverKey;
  if (!Object.keys(data).length) return errorResponse("Yangilanish ma'lumoti yo'q");
  await db.collection.update({ where: { id }, data });
  return okResponse({ ok: true });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    await requireAdmin();
  } catch {
    return errorResponse("Admin ruxsati talab qilinadi", 403);
  }
  const { id } = await params;
  const collection = await db.collection.findUnique({ where: { id } });
  if (!collection) return errorResponse("Toplam topilmadi", 404);
  await deleteR2Object(collection.coverKey);
  await db.collection.delete({ where: { id } });
  return okResponse({ ok: true });
}
