import { compare } from "bcryptjs";
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { errorResponse, okResponse } from "@/lib/api";
import { checkRateLimit } from "@/lib/rate-limit";
import { createSession } from "@/lib/session";
import { authSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";
  if (!checkRateLimit(`login:${ip}`, 10, 15 * 60 * 1000)) {
    return errorResponse("Juda ko'p urinish. 15 daqiqadan keyin qayta urinib ko'ring.", 429);
  }

  const parsed = authSchema.omit({ name: true }).safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message ?? "Ma'lumot noto'g'ri");
  }

  const user = await db.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  });
  if (!user || !(await compare(parsed.data.password, user.passwordHash))) {
    return errorResponse("Email yoki parol noto'g'ri", 401);
  }

  await createSession(user.id);
  return okResponse({ ok: true });
}
