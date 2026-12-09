"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import AddToCartButton from "@/components/AddToCartButton";
import WishlistButton from "@/components/WishlistButton";
import type { PaginationInfo, Product, ProductsResponse } from "@/types/product";

type Props = {
  initialProducts: Product[];
  pagination: PaginationInfo;
};

export default function ProductCatalogClient({
  initialProducts,
  pagination,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const category = searchParams.get("category") ?? "all";
  const search = searchParams.get("search") ?? "";
  const sort = searchParams.get("sort") ?? "default";

  const [items, setItems] = useState<Product[]>(initialProducts);
  const [totalItems, setTotalItems] = useState(pagination.totalItems);
  const [loadingApi, setLoadingApi] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  function updateFilters(next: {
    category?: string;
    search?: string;
    sort?: string;
  }) {
    const params = new URLSearchParams(searchParams.toString());

    const nextCategory = next.category ?? category;
    const nextSearch = next.search ?? search;
    const nextSort = next.sort ?? sort;

    if (nextCategory && nextCategory !== "all") {
      params.set("category", nextCategory);
    } else {
      params.delete("category");
    }

    if (nextSearch.trim()) {
      params.set("search", nextSearch);
    } else {
      params.delete("search");
    }

    if (nextSort && nextSort !== "default") {
      params.set("sort", nextSort);
    } else {
      params.delete("sort");
    }

    const qs = params.toString();
    router.replace(`/products${qs ? `?${qs}` : ""}`, { scroll: false });
  }

  async function refreshFromApi(selectedCategory = category) {
    setLoadingApi(true);
    setApiError(null);

    try {
      const qs =
        selectedCategory !== "all"
          ? `?category=${encodeURIComponent(selectedCategory)}`
          : "";
      const response = await fetch(`/api/products${qs}`);
      if (!response.ok) {
        throw new Error("Failed to load products from /api/products.");
      }
      const data = (await response.json()) as ProductsResponse;
      setItems(data.products);
      setTotalItems(data.pagination.totalItems);
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "Failed to refresh products."
      );
    } finally {
      setLoadingApi(false);
    }
  }

  const categories = Array.from(
    new Set(initialProducts.map((product) => product.category))
  );

  const query = search.trim().toLowerCase();
  let filtered = items.filter((product) => {
    const matchesCategory =
      category === "all" ||
      product.category.toLowerCase() === category.toLowerCase() ||
      product.subCategory.toLowerCase() === category.toLowerCase();
    const matchesQuery =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.brand.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query) ||
      product.subCategory.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  if (sort === "price") {
    filtered = [...filtered].sort((a, b) => a.price - b.price);
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">
            Filter &amp; Search Products
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500">
              Showing {filtered.length} of {items.length} loaded items (
              {totalItems} total)
            </span>
            <button
              type="button"
              disabled={loadingApi}
              onClick={() => refreshFromApi("all")}
              className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              {loadingApi ? "Refreshing..." : "Refresh from /api/products"}
            </button>
          </div>
        </div>

        {apiError && (
          <p role="alert" className="mt-2 text-xs text-red-600">
            {apiError}
          </p>
        )}

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="product-search"
              className="block text-xs font-medium uppercase text-slate-500"
            >
              Search
            </label>
            <input
              id="product-search"
              type="text"
              value={search}
              onChange={(e) => updateFilters({ search: e.target.value })}
              placeholder="Search name, brand..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="product-category"
              className="block text-xs font-medium uppercase text-slate-500"
            >
              Category
            </label>
            <select
              id="product-category"
              value={category}
              onChange={(e) => updateFilters({ category: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="product-sort"
              className="block text-xs font-medium uppercase text-slate-500"
            >
              Sort
            </label>
            <select
              id="product-sort"
              value={sort}
              onChange={(e) => updateFilters({ sort: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            >
              <option value="default">Default Order</option>
              <option value="price">Price: Low to High</option>
            </select>
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <p className="rounded-xl bg-white p-6 text-sm text-slate-600 shadow-sm ring-1 ring-slate-200">
          No products matched your selected filters.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          {filtered.map((product) => (
            <div
              key={product.id}
              className="flex flex-col rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:ring-slate-400"
            >
              <Link href={`/products/${product.id}`} className="block">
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
                <h3 className="mt-1 font-semibold text-slate-900 hover:underline">
                  {product.name}
                </h3>
              </Link>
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
              <div className="mt-4 flex flex-wrap gap-2">
                <AddToCartButton
                  productId={product.id}
                  productName={product.name}
                  price={product.price}
                  image={product.images[0]}
                  variant={product.variants[0]?.name ?? "Standard"}
                  maxStock={product.stock}
                  compact
                />
                <WishlistButton productId={product.id} compact />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
