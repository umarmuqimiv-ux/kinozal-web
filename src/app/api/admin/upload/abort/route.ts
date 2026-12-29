import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { errorResponse, okResponse } from "@/lib/api";
import { abortMultipart } from "@/lib/r2";

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return errorResponse("Admin ruxsati talab qilinadi", 403);
  }

  const body = (await request.json()) as {
    key?: string;
    uploadId?: string;
  };
  if (!body.key || !body.uploadId) {
    return errorResponse("Upload ma'lumotlari noto'g'ri");
  }
  await abortMultipart(body.key, body.uploadId);
  return okResponse({ ok: true });
}
