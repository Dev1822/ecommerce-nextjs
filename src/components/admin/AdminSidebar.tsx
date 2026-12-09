"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOutAction } from "@/app/login/actions";

const adminLinks = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/reviews", label: "Reviews" },
];

export default function AdminSidebar({
  userName,
  userEmail,
}: {
  userName?: string | null;
  userEmail?: string | null;
}) {
  const pathname = usePathname();

  return (
    <aside className="w-full shrink-0 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 md:w-64">
      <div className="space-y-1 border-b border-slate-200 pb-4">
        <p className="text-sm font-semibold text-slate-900">
          {userName ?? "Store Admin"}
        </p>
        <p className="text-xs text-slate-500">{userEmail}</p>
        <span className="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700">
          ADMIN
        </span>
      </div>

      <nav className="mt-4 space-y-1 text-sm">
        {adminLinks.map((item) => {
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-md px-2.5 py-1.5 transition-colors ${
                isActive
                  ? "bg-slate-900 font-medium text-white"
                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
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
  );
}
