export default function AdminLoading() {
  return (
    <div className="space-y-6">
      <div className="h-9 w-56 animate-pulse rounded-lg bg-slate-200" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-xl bg-white shadow-sm"
          />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-xl bg-white shadow-sm" />
    </div>
  );
}
