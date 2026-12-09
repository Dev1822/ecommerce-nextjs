import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { signOutAction } from "@/app/login/actions";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-10 md:flex-row md:items-start">
      <aside className="w-full shrink-0 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 md:w-64">
        <div className="space-y-1 border-b border-slate-200 pb-4">
          <p className="text-sm font-semibold text-slate-900">
            {session.user.name ?? "Customer"}
          </p>
          <p className="text-xs text-slate-500">{session.user.email}</p>
          <span className="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700">
            {session.user.role}
          </span>
        </div>

        <nav className="mt-4 space-y-1 text-sm">
          <Link
            href="/orders"
            className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
          >
            My Orders
          </Link>
          <Link
            href="/wishlist"
            className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
          >
            Wishlist
          </Link>
          <Link
            href="/dashboard"
            className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
          >
            Profile
          </Link>
          <Link
            href="/checkout"
            className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
          >
            Checkout
          </Link>
          {session.user.role === "ADMIN" && (
            <Link
              href="/admin"
              className="block rounded-md px-2.5 py-1.5 font-medium text-slate-900 hover:bg-slate-100"
            >
              Admin Panel
            </Link>
          )}
        </nav>

        <form
          action={signOutAction}
          className="mt-6 border-t border-slate-200 pt-4"
        >
          <button
            type="submit"
            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Logout
          </button>
        </form>
      </aside>

      <section className="min-w-0 flex-1">{children}</section>
    </div>
  );
}
