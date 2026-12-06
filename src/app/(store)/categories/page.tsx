import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function CategoriesPage() {
  return (
    <div className="flex flex-1 flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-12">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
          <p className="text-slate-600">
            Explore product categories and nested category routes.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/categories/electronics"
            className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:ring-slate-400"
          >
            <h2 className="font-semibold text-slate-900">Electronics</h2>
            <p className="mt-1 text-sm text-slate-500">
              Navigate to /categories/electronics
            </p>
          </Link>
        </div>
      </main>
    </div>
  );
}
