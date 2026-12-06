import Image from "next/image";
import Link from "next/link";
import { products } from "@/lib/products";

type Props = {
  searchParams: Promise<{
    search?: string;
    page?: string;
    sort?: string;
  }>;
};

export default async function ProductsPage({ searchParams }: Props) {
  const { search, page, sort } = await searchParams;

  const query = search?.trim().toLowerCase() ?? "";
  let filteredProducts = query
    ? products.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.brand.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query)
      )
    : [...products];

  if (sort === "price") {
    filteredProducts = [...filteredProducts].sort((a, b) => a.price - b.price);
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Products</h1>
        <p className="text-slate-600">
          Browse our catalog or test search parameters and dynamic product
          routes.
        </p>
      </div>

      <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-lg font-semibold">Active Search Parameters</h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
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
            <dd className="mt-1 font-mono text-sm">{page ?? "1"}</dd>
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
            href="/products?search=phone&page=2&sort=price"
            className="rounded-md bg-slate-100 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-200"
          >
            Try ?search=phone&amp;page=2&amp;sort=price
          </Link>
          <Link
            href="/products"
            className="rounded-md bg-slate-100 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-200"
          >
            Clear Parameters
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Catalog</h2>
        {filteredProducts.length === 0 ? (
          <p className="rounded-xl bg-white p-6 text-sm text-slate-600 shadow-sm ring-1 ring-slate-200">
            No products matched your search.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {filteredProducts.map((product) => (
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
                  {product.brand} &middot; {product.category}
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
    </div>
  );
}
