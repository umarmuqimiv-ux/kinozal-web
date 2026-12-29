import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { errorResponse, okResponse } from "@/lib/api";
import { presignUploadPart } from "@/lib/r2";

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return errorResponse("Admin ruxsati talab qilinadi", 403);
  }

  const body = (await request.json()) as {
    key?: string;
    uploadId?: string;
    partNumber?: number;
  };
  if (
    !body.key ||
    !body.uploadId ||
    !Number.isInteger(body.partNumber) ||
    (body.partNumber ?? 0) < 1
  ) {
    return errorResponse("Upload ma'lumotlari noto'g'ri");
  }
  const url = await presignUploadPart(
    body.key,
    body.uploadId,
    body.partNumber as number,
  );
  return okResponse({ url });
}
