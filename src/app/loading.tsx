export default function Loading() {
  return (
    <main className="content-section" aria-busy="true" aria-label="Yuklanmoqda">
      <div className="page-skeleton-hero" />
      <div className="page-skeleton-row">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="page-skeleton-card" />
        ))}
      </div>
    </main>
  );
}
