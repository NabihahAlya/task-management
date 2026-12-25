export default function Loading() {
  return (
    <div role="status" aria-label="Memuat" className="page-container max-w-none animate-pulse space-y-4">
      <div className="h-8 w-48 rounded-xl bg-brand-orange-light" />
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => <div key={i} className="card h-40" />)}
      </div>
    </div>
  );
}
