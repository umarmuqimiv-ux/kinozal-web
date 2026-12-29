import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { errorResponse, okResponse } from "@/lib/api";
import { completeMultipart } from "@/lib/r2";

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return errorResponse("Admin ruxsati talab qilinadi", 403);
  }

  const body = (await request.json()) as {
    key?: string;
    uploadId?: string;
    parts?: Array<{ ETag?: string; PartNumber?: number }>;
  };
  if (
    !body.key ||
    !body.uploadId ||
    !body.parts?.length ||
    body.parts.some(
      (part) => !part.ETag || !Number.isInteger(part.PartNumber),
    )
  ) {
    return errorResponse("Upload yakunlash ma'lumotlari noto'g'ri");
  }
  await completeMultipart(
    body.key,
    body.uploadId,
    body.parts as Array<{ ETag: string; PartNumber: number }>,
  );
  return okResponse({ ok: true, key: body.key });
}
