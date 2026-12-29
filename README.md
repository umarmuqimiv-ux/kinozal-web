# KinoZal Web

KinoZal Web — Next.js App Router, TypeScript va Tailwind CSS asosidagi mustaqil kino va serial streaming platformasi. Telegram bot yoki Mini App emas; barcha video fayllar Cloudflare R2 da saqlanadi va 5 GB+ fayllar uchun brauzer orqali multipart upload ishlatiladi.

## Texnologiyalar

- Next.js App Router + TypeScript + Tailwind CSS
- PostgreSQL + Prisma
- Cloudflare R2 (S3-compatible), AWS SDK presigned URLs
- bcrypt + secure httpOnly session cookie
- HTML5 video player, minute-level watch progress
- Framer Motion, responsive dark cinema UI, PWA manifest

## Lokal ishga tushirish

1. Node.js 20+ va PostgreSQL o'rnating.
2. `.env.example` ni `.env.local` sifatida nusxalang va qiymatlarni to'ldiring.
3. Paketlarni o'rnating va migrationni qo'llang:

```bash
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

Docker Desktop mavjud bo'lsa, lokal PostgreSQLni bir buyruqda ishga tushirish mumkin:

```bash
npm run db:up
```

Keyin `.env.local` ichida quyidagi manzilni ishlating:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/kinozal"
```

So'ng migration va development serverni ishga tushiring:

```bash
npm run db:setup
npm run dev
```

`prisma migrate dev` lokal migration yaratish/qo'llash uchun. Baza mavjud bo'lsa, `prisma migrate deploy` ishlating.

## Muhit o'zgaruvchilari

- `DATABASE_URL` — Railway PostgreSQL connection URL.
- `R2_ACCOUNT_ID` — Cloudflare account ID.
- `R2_ACCESS_KEY_ID` — R2 API token access key.
- `R2_SECRET_ACCESS_KEY` — R2 API token secret.
- `R2_BUCKET` — R2 bucket nomi.
- `R2_PUBLIC_URL` — Public R2 custom domain yoki bucket URL.
- `SESSION_SECRET` — kamida 32 belgili random secret.
- `ADMIN_EMAIL` — yagona admin email. Server har bir admin sahifa/API so'rovda bu emailni tekshiradi.

## Cloudflare R2 sozlash

1. R2 bucket yarating va R2 API token yarating.
2. `R2_PUBLIC_URL` uchun public bucket/custom domain ulang.
3. Direct browser multipart upload uchun bucket CORS qo'ying:

```json
[
  {
    "AllowedOrigins": ["http://localhost:3000", "https://your-domain.com"],
    "AllowedMethods": ["GET", "PUT", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

R2 access keylari faqat serverda qoladi. Brauzer faqat qisqa muddatli presigned URL oladi. Video fayllar serverdan o'tmasdan R2 ga yuklanadi.

## Railway deploy

1. Railway'da yangi project yarating.
2. PostgreSQL plugin qo'shing va `DATABASE_URL` ni Railway environmentga nusxalang.
3. GitHub repo'ni Railway service sifatida ulang.
4. Railway Variables bo'limiga `.env.example` dagi barcha qiymatlarni qo'ying.
5. Build command:

```bash
npm run build
```

6. Start command:

```bash
npm run start
```

7. Deploydan oldin migration qo'llang:

```bash
npm run prisma:deploy
```

Railway release command sifatida `npm run prisma:deploy` yoki deploydan keyin shell'da shu commandni ishlatish mumkin. Migrationlar faqat qo'shimcha (`CREATE TABLE`, `ALTER`) va xavfsiz; `migrate reset`, `DROP TABLE` yoki cleanup job ishlatilmaydi.

## Test qilish

- `npm run lint` — ESLint.
- `npm run build` — production build.
- `/register` — yangi user yarating. `ADMIN_EMAIL` bilan ro'yxatdan o'tgan user admin bo'ladi.
- `/admin` — faqat admin email uchun ochiladi.
- `/admin/movies` — video, poster, backdrop upload; 5 GB+ uchun multipart.
- `/series` va `/collections` — public sahifalar.
- `/watch/movie/<id>` yoki `/watch/episode/<id>` — presigned streaming va progress.

## Ma'lumot xavfsizligi

- PostgreSQL faqat metadata saqlaydi.
- Media fayllar faqat R2 da.
- Movies hech qanday avtomatik cleanup/TTL bilan o'chirilmaydi; faqat admin tasdiqli delete.
- Admin route va API har safar serverda `ADMIN_EMAIL` bilan tekshiriladi.
- Login/registration rate-limit qilinadi.
