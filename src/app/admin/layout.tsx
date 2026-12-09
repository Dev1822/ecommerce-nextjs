import Link from "next/link";
import { redirect } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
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
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-10 md:flex-row md:items-start">
      <AdminSidebar
        userName={access.user.name}
        userEmail={access.user.email}
      />
      <section className="min-w-0 flex-1">{children}</section>
    </div>
  );
}
