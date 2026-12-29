import { randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { errorResponse, okResponse } from "@/lib/api";
import { initiateMultipart } from "@/lib/r2";

const kinds = ["video", "poster", "backdrop", "thumbnail", "subtitle"] as const;

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return errorResponse("Admin ruxsati talab qilinadi", 403);
  }

  const body = (await request.json()) as {
    kind?: string;
    extension?: string;
    contentType?: string;
  };
  if (!kinds.includes(body.kind as (typeof kinds)[number])) {
    return errorResponse("Upload turi noto'g'ri");
  }
  const extension =
    body.extension && /^[a-z0-9]{1,8}$/i.test(body.extension)
      ? `.${body.extension.toLowerCase()}`
      : "";
  const contentType =
    body.contentType && /^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+$/i.test(body.contentType)
      ? body.contentType
      : "application/octet-stream";
  const key = `${body.kind}/${randomUUID()}${extension}`;
  const uploadId = await initiateMultipart(key, contentType);
  return okResponse({ key, uploadId });
}
