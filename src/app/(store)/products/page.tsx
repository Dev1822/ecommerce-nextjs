import { Suspense } from "react";
import ProductCatalogClient from "@/components/ProductCatalogClient";
import { fetchProducts, getRenderedTimestamp } from "@/lib/products";

export const revalidate = 60;

export default async function ProductsPage() {
  const { products, pagination } = await fetchProducts({ limit: "24" });
  const renderedAt = getRenderedTimestamp();

  return (
    <div className="flex flex-col gap-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Products</h1>
        <p className="text-slate-600">
          Server-rendered with ISR (revalidates every 60 seconds) &middot;{" "}
          {pagination.totalItems} total products in catalog.
        </p>
        <p className="font-mono text-xs text-slate-500">
          Rendered at: {renderedAt}
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl bg-white p-6 text-sm text-slate-500 shadow-sm ring-1 ring-slate-200">
            Loading product filters...
          </div>
        }
      >
        <ProductCatalogClient
          initialProducts={products}
          pagination={pagination}
        />
      </Suspense>
    </div>
  );
}
