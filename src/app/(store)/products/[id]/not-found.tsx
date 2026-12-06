import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <p className="text-sm font-medium text-slate-500">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
        Product Not Found
      </h1>
      <p className="mt-3 text-slate-600">
        The product you requested does not exist or may have been removed.
      </p>
      <div className="mt-6">
        <Link
          href="/products"
          className="inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-700"
        >
          Back to Products
        </Link>
      </div>
    </div>
  );
}
