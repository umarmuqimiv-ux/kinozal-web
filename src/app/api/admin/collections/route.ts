import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { errorResponse, okResponse } from "@/lib/api";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return errorResponse("Admin ruxsati talab qilinadi", 403);
  }
  const body = (await request.json()) as { name?: string; coverKey?: string };
  if (!body.name?.trim() || !body.coverKey) {
    return errorResponse("Toplam nomi va muqovasi kerak");
  }
  const collection = await db.collection.create({
    data: { name: body.name.trim(), coverKey: body.coverKey },
  });
  return okResponse({ id: collection.id }, 201);
}
