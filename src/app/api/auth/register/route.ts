import { Prisma } from "@prisma/client";
import { hash } from "bcryptjs";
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
  if (!checkRateLimit(`register:${ip}`, 5, 60 * 60 * 1000)) {
    return errorResponse("Juda ko'p urinish. Keyinroq qayta urinib ko'ring.", 429);
  }

  const parsed = authSchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message ?? "Ma'lumot noto'g'ri");
  }

  const email = parsed.data.email.toLowerCase();
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (adminEmail && email === adminEmail) {
    return errorResponse("Bu email bilan ro'yxatdan o'tish taqiqlangan", 403);
  }

  const passwordHash = await hash(parsed.data.password, 12);

  try {
    const user = await db.user.create({
      data: {
        email,
        passwordHash,
        name: parsed.data.name,
        role: "USER",
      },
    });
    await createSession(user.id);
    return okResponse({ ok: true }, 201);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return errorResponse("Bu email allaqachon ro'yxatdan o'tgan", 409);
    }
    throw error;
  }
}
