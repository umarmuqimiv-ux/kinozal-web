import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { MediaCard } from "@/components/media-card";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 24;

type Props = { searchParams: Promise<{ page?: string }> };

export default async function CollectionsPage({ searchParams }: Props) {
  const session = await getSession();
  if (!session) redirect("/register");

  const { page: rawPage } = await searchParams;
  const page = Math.max(1, Number.parseInt(rawPage ?? "1", 10) || 1);
  const [collections, total] = await Promise.all([
    db.collection.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: { id: true, name: true, coverKey: true },
    }),
    db.collection.count(),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const publicUrl = process.env.R2_PUBLIC_URL ?? "";

  return (
    <main className="list-page">
      <h1>Toplamlar</h1>
      {collections.length === 0 ? (
        <p className="empty-text">Hozircha toplamlar qo&apos;shilmagan.</p>
      ) : (
        <div className="media-grid">
          {collections.map((item) => (
            <MediaCard
              key={item.id}
              href={`/collections/${item.id}`}
              title={item.name}
              posterKey={item.coverKey}
              publicUrl={publicUrl}
              label="Toplam"
            />
          ))}
        </div>
      )}
      {totalPages > 1 && (
        <div className="pagination">
          {page > 1 && <Link href={`/collections?page=${page - 1}`}>Oldingi</Link>}
          <span>{page} / {totalPages}</span>
          {page < totalPages && <Link href={`/collections?page=${page + 1}`}>Keyingi</Link>}
        </div>
      )}
    </main>
  );
}
