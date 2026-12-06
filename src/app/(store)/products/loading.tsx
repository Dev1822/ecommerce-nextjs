export default function ProductsLoading() {
  return (
    <div className="flex flex-col gap-6">
      <div className="h-9 w-48 animate-pulse rounded-lg bg-slate-200" />
      <div className="h-28 animate-pulse rounded-xl bg-white shadow-sm ring-1 ring-slate-200" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div
            key={item}
            className="h-64 animate-pulse rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200"
          />
        ))}
      </div>
    </div>
  );
}
