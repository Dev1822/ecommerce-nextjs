"use client";

export default function ProductsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-red-200">
      <h2 className="text-2xl font-bold tracking-tight text-red-700">
        Something went wrong!
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        We could not load product data right now. Please make sure the Express
        API server is running and try again.
      </p>
      {error.message && (
        <p className="mt-2 font-mono text-xs text-slate-500">{error.message}</p>
      )}
      <button
        type="button"
        onClick={() => reset()}
        className="mt-6 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-700"
      >
        Try again
      </button>
    </div>
  );
}
