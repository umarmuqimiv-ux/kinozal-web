import { okResponse } from "@/lib/api";
import { destroySession } from "@/lib/session";

export async function POST() {
  await destroySession();
  return okResponse({ ok: true });
}
