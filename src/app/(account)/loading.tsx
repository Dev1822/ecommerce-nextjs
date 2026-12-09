export default function AccountLoading() {
  return (
    <div className="space-y-4 rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
      <div className="h-24 w-full animate-pulse rounded bg-slate-100" />
      <div className="h-24 w-full animate-pulse rounded bg-slate-100" />
    </div>
  );
}
