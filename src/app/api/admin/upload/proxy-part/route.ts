import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { errorResponse, okResponse } from "@/lib/api";
import { uploadPartBuffer } from "@/lib/r2";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return errorResponse("Admin ruxsati talab qilinadi", 403);
  }

  const key = request.nextUrl.searchParams.get("key") ?? "";
  const uploadId = request.nextUrl.searchParams.get("uploadId") ?? "";
  const partNumber = Number.parseInt(
    request.nextUrl.searchParams.get("partNumber") ?? "",
    10,
  );

  if (
    !key ||
    key.length > 512 ||
    !uploadId ||
    !Number.isInteger(partNumber) ||
    partNumber < 1
  ) {
    return errorResponse("Upload ma'lumotlari noto'g'ri", 400);
  }

  const buffer = new Uint8Array(await request.arrayBuffer());
  if (!buffer.byteLength) {
    return errorResponse("Fayl qismi bo'sh", 400);
  }

  try {
    const etag = await uploadPartBuffer(key, uploadId, partNumber, buffer);
    return okResponse({ ETag: etag, PartNumber: partNumber });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Yuklashda xatolik yuz berdi";
    return errorResponse(message, 502);
  }
}
