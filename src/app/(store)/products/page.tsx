import { Suspense } from "react";
import Link from "next/link";
import ProductCatalogClient from "@/components/ProductCatalogClient";
import { connectToDatabase } from "@/lib/mongodb";
import { getRenderedTimestamp } from "@/lib/products";
import Product from "@/models/Product";
import type { Product as ProductType } from "@/types/product";

export const revalidate = 60;

export default async function ProductsPage() {
  await connectToDatabase();
  const docs = await Product.find().sort({ createdAt: -1 }).lean();

  const products: ProductType[] = docs.map((doc) => {
    const id = String(doc._id);
    const stock = doc.stock ?? 0;
    const imageUrl = doc.imageUrl || "/images/product-phone.svg";

    return {
      id,
      name: doc.name,
      description: doc.description ?? "",
      price: doc.price,
      brand: "NovaMart",
      category: doc.category || "general",
      subCategory: "general",
      rating: 4.5,
      images: [imageUrl],
      stock,
      variants: [
        {
          id: `v-${id}-1`,
          name: "Standard",
          color: "Default",
          price: doc.price,
          stock,
        },
      ],
    };
  });

  const pagination = {
    page: 1,
    limit: products.length || 24,
    totalItems: products.length,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  };

  const renderedAt = getRenderedTimestamp();

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Products</h1>
          <p className="text-slate-600">
            Stored in MongoDB &middot; {pagination.totalItems} products
            available.
          </p>
          <p className="font-mono text-xs text-slate-500">
            Rendered at: {renderedAt}
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          + Add Product
        </Link>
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
