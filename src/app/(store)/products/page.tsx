import Image from "next/image";
import Link from "next/link";
import { fetchProducts } from "@/lib/products";

type Props = {
  searchParams: Promise<{
    category?: string;
    subCategory?: string;
    search?: string;
    page?: string;
    sort?: string;
  }>;
};

function buildProductsUrl(params: {
  category?: string;
  subCategory?: string;
  search?: string;
  sort?: string;
  page?: number;
}) {
  const query = new URLSearchParams();
  if (params.category) query.set("category", params.category);
  if (params.subCategory) query.set("subCategory", params.subCategory);
  if (params.search) query.set("search", params.search);
  if (params.sort) query.set("sort", params.sort);
  if (params.page && params.page > 1) query.set("page", String(params.page));

  const qs = query.toString();
  return `/products${qs ? `?${qs}` : ""}`;
}

export default async function ProductsPage({ searchParams }: Props) {
  const { category, subCategory, search, page, sort } = await searchParams;

  const { products, pagination } = await fetchProducts({
    category,
    subCategory,
    search,
    sort,
    page,
  });

  return (
    <div className="flex flex-col gap-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Products</h1>
        <p className="text-slate-600">
          Showing page {pagination.page} of {pagination.totalPages} (
          {pagination.totalItems} products)
        </p>
      </div>

      <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-lg font-semibold">Active Filters &amp; Query</h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-5">
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-xs font-medium uppercase text-slate-500">
              category
            </dt>
            <dd className="mt-1 font-mono text-sm">{category ?? "all"}</dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-xs font-medium uppercase text-slate-500">
              subCategory
            </dt>
            <dd className="mt-1 font-mono text-sm">{subCategory ?? "all"}</dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-xs font-medium uppercase text-slate-500">
              search
            </dt>
            <dd className="mt-1 font-mono text-sm">{search ?? "none"}</dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-xs font-medium uppercase text-slate-500">
              page
            </dt>
            <dd className="mt-1 font-mono text-sm">{pagination.page}</dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-xs font-medium uppercase text-slate-500">
              sort
            </dt>
            <dd className="mt-1 font-mono text-sm">{sort ?? "default"}</dd>
          </div>
        </dl>

        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <Link
            href="/products?category=electronics&subCategory=earphone"
            className="rounded-md bg-slate-100 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-200"
          >
            Electronics / Earphone
          </Link>
          <Link
            href="/products?search=phone&page=1&sort=price"
            className="rounded-md bg-slate-100 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-200"
          >
            Search &quot;phone&quot; (Price Sort)
          </Link>
          <Link
            href="/products"
            className="rounded-md bg-slate-100 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-200"
          >
            Clear Filters
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Catalog</h2>
        {products.length === 0 ? (
          <p className="rounded-xl bg-white p-6 text-sm text-slate-600 shadow-sm ring-1 ring-slate-200">
            No products matched your filters.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {products.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.id}`}
                className="flex flex-col rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:ring-slate-400"
              >
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  width={240}
                  height={180}
                  className="mb-4 h-36 w-full rounded-lg object-cover"
                />
                <span className="text-xs font-medium text-slate-500">
                  {product.brand} &middot; {product.category} /{" "}
                  {product.subCategory}
                </span>
                <h3 className="mt-1 font-semibold text-slate-900">
                  {product.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                  {product.description}
                </p>
                <div className="mt-auto flex items-center justify-between pt-4 text-sm">
                  <span className="font-bold text-slate-900">
                    ${product.price}
                  </span>
                  <span className="text-slate-500">
                    ★ {product.rating} &middot; {product.stock} in stock
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <div className="flex items-center justify-between rounded-xl bg-white px-6 py-4 shadow-sm ring-1 ring-slate-200">
        <span className="text-sm text-slate-600">
          Page {pagination.page} of {pagination.totalPages}
        </span>
        <div className="flex gap-3 text-sm">
          {pagination.hasPrevPage ? (
            <Link
              href={buildProductsUrl({
                category,
                subCategory,
                search,
                sort,
                page: pagination.page - 1,
              })}
              className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100"
            >
              Previous
            </Link>
          ) : (
            <span className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-400">
              Previous
            </span>
          )}

          {pagination.hasNextPage ? (
            <Link
              href={buildProductsUrl({
                category,
                subCategory,
                search,
                sort,
                page: pagination.page + 1,
              })}
              className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100"
            >
              Next
            </Link>
          ) : (
            <span className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-400">
              Next
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
