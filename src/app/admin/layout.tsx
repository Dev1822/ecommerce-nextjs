import Link from "next/link";
import { redirect } from "next/navigation";
import { checkAdminAccess } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const access = await checkAdminAccess();

  if (!access.authorized && access.status === 401) {
    redirect("/login?callbackUrl=/admin");
  }

  if (!access.authorized) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 px-6 py-12">
        <div
          role="alert"
          className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-red-200"
        >
          <h1 className="text-2xl font-bold text-red-700">Access Denied</h1>
          <p className="mt-2 text-sm text-slate-600">{access.error}</p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            Return to Storefront
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col bg-slate-100 md:flex-row">
      <aside className="w-full shrink-0 bg-slate-900 p-6 text-slate-100 md:w-64">
        <div className="border-b border-slate-700 pb-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
            Admin Console
          </p>
          <p className="mt-1 text-sm font-medium text-white">
            {access.user.name ?? access.user.email}
          </p>
        </div>

        <nav className="mt-6 space-y-1 text-sm">
          <Link
            href="/admin"
            className="block rounded-lg px-3 py-2 text-slate-200 hover:bg-slate-800 hover:text-white"
          >
            Dashboard
          </Link>
          <Link
            href="/admin/products"
            className="block rounded-lg px-3 py-2 text-slate-200 hover:bg-slate-800 hover:text-white"
          >
            Products
          </Link>
          <Link
            href="/admin/orders"
            className="block rounded-lg px-3 py-2 text-slate-200 hover:bg-slate-800 hover:text-white"
          >
            Orders
          </Link>
          <Link
            href="/admin/users"
            className="block rounded-lg px-3 py-2 text-slate-200 hover:bg-slate-800 hover:text-white"
          >
            Users
          </Link>
          <Link
            href="/admin/reviews"
            className="block rounded-lg px-3 py-2 text-slate-200 hover:bg-slate-800 hover:text-white"
          >
            Reviews
          </Link>
        </nav>

        <div className="mt-8 border-t border-slate-700 pt-4">
          <Link
            href="/"
            className="block rounded-lg border border-slate-700 px-3 py-2 text-center text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            &larr; Storefront
          </Link>
        </div>
      </aside>

      <div className="min-w-0 flex-1 p-6 sm:p-8">{children}</div>
    </div>
  );
}
