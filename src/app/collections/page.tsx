import { db } from "@/lib/db";
import { MediaCard } from "@/components/media-card";

export const dynamic = "force-dynamic";

export default async function CollectionsPage() {
  const collections = await db.collection.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, coverKey: true },
  });
  const publicUrl = process.env.R2_PUBLIC_URL ?? "";
  return (
    <main className="list-page">
      <h1>Toplamlar</h1>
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
    </main>
  );
}
