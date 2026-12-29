import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail) {
    console.error("Xato: .env.local da ADMIN_EMAIL ko'rsatilmagan.");
    process.exit(1);
  }

  if (!process.env.DATABASE_URL) {
    console.error("Xato: .env.local da DATABASE_URL ko'rsatilmagan.");
    process.exit(1);
  }

  const rl = createInterface({ input, output });
  try {
    console.log(`Admin email: ${adminEmail}`);
    const password = (await rl.question("Admin parolini kiriting (kamida 8 belgi): ")).trim();
    if (password.length < 8) {
      console.error("Xato: Parol kamida 8 belgidan iborat bo'lishi kerak.");
      process.exit(1);
    }

    const passwordHash = await hash(password, 12);
    const user = await prisma.user.upsert({
      where: { email: adminEmail },
      update: { passwordHash, role: "ADMIN" },
      create: {
        email: adminEmail,
        passwordHash,
        name: "Admin",
        role: "ADMIN",
      },
    });

    console.log(`Admin akkaunti tayyor: ${user.email} (role: ${user.role})`);
  } finally {
    rl.close();
    await prisma.$disconnect();
  }
}

main().catch(async (error) => {
  console.error("Seed xatosi:", error.message ?? error);
  await prisma.$disconnect();
  process.exit(1);
});
