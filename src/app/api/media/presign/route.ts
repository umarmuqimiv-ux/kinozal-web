import { NextRequest } from "next/server";
import { errorResponse, okResponse } from "@/lib/api";
import { presignRead } from "@/lib/r2";
import { getSession } from "@/lib/session";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return errorResponse("Kirish talab qilinadi", 401);
  const body = (await request.json()) as { key?: string };
  if (!body.key || body.key.length > 512) {
    return errorResponse("Media kaliti noto'g'ri");
  }
  const url = await presignRead(body.key);
  return okResponse({ url });
}
