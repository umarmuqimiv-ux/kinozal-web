import { requireAdminPage } from "@/lib/admin";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  await requireAdminPage();
  const [movieCount, seriesCount, userCount, viewEvents] = await Promise.all([
    db.movie.count(),
    db.series.count(),
    db.user.count(),
    db.viewEvent.findMany({
      take: 5000,
      select: { movieId: true, episodeId: true },
    }),
  ]);
  const counts = new Map<string, number>();
  for (const event of viewEvents) {
    const key = event.movieId ?? event.episodeId;
    if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const top = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  return (
    <div>
      <h1>Dashboard</h1>
      <div className="stat-grid">
        <article><span>Filmlar</span><strong>{movieCount}</strong></article>
        <article><span>Seriallar</span><strong>{seriesCount}</strong></article>
        <article><span>Foydalanuvchilar</span><strong>{userCount}</strong></article>
        <article><span>Ko&apos;rishlar</span><strong>{viewEvents.length}</strong></article>
      </div>
      <section className="chart-card">
        <h2>Eng ko&apos;p ko&apos;rilgan</h2>
        {top.map(([id, count]) => (
          <div className="chart-row" key={id}>
            <span>{id}</span>
            <i style={{ width: `${Math.max(8, (count / (top[0]?.[1] ?? 1)) * 100)}%` }} />
            <b>{count}</b>
          </div>
        ))}
      </section>
    </div>
  );
}
