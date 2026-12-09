import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <p className="text-sm font-medium text-slate-500">404</p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">
        Order Not Found
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        We could not find this order or you do not have permission to view it.
      </p>
      <Link
        href="/orders"
        className="mt-6 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
      >
        Back to My Orders
      </Link>
    </div>
  );
}
