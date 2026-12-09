"use client";

export default function AccountError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-red-200">
      <h2 className="text-2xl font-bold text-red-700">Something went wrong</h2>
      <p className="mt-2 text-sm text-slate-600">
        {error.message || "Unable to load your account information."}
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
      >
        Try again
      </button>
    </div>
  );
}
