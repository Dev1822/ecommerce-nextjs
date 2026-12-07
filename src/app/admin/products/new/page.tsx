import Link from "next/link";
import AddProductForm from "@/components/admin/AddProductForm";
import { isAdminAuthorized } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const authorized = await isAdminAuthorized();

  if (!authorized) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-6 py-12">
        <div
          role="alert"
          className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-red-200"
        >
          <h1 className="text-2xl font-bold text-red-700">Access Denied</h1>
          <p className="mt-2 text-sm text-slate-600">
            Admin authorization is required to add products.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-12">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Add Product
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create a new product using React Hook Form, Zod, and a Server
            Action.
          </p>
        </div>
        <Link
          href="/admin"
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Back to Admin
        </Link>
      </div>

      <AddProductForm />
    </div>
  );
}
