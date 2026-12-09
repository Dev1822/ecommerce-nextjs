import Link from "next/link";
import { getCatalogCategories } from "@/lib/catalog";

export const revalidate = 60;

export default async function CategoriesPage() {
  const categories = await getCatalogCategories();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Categories
        </h1>
        <p className="text-slate-600">
          Browse our store by product category.
        </p>
      </div>

      {categories.length === 0 ? (
        <div className="rounded-xl bg-white p-8 text-sm text-slate-600 shadow-sm ring-1 ring-slate-200">
          No categories available right now.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/categories/${encodeURIComponent(cat.slug)}`}
              className="flex flex-col justify-between rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:ring-slate-400"
            >
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {cat.label}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {cat.count} {cat.count === 1 ? "product" : "products"}
                </p>
              </div>
              <span className="mt-4 text-xs font-medium text-slate-700">
                Shop {cat.label} &rarr;
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
