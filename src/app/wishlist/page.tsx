"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { Product, ProductsResponse } from "@/types/product";

export default function WishlistPage() {
  const productIds = useWishlistStore((state) => state.productIds);
  const removeItem = useWishlistStore((state) => state.removeItem);

  const [products, setProducts] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (productIds.length === 0) {
      return;
    }

    let cancelled = false;

    fetch("/api/products")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data: ProductsResponse) => {
        if (!cancelled) {
          setProducts(data.products);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoaded(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [productIds.length]);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Wishlist
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Products you have saved for later.
        </p>
      </div>

      {productIds.length === 0 ? (
        <div className="rounded-xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-600">Your wishlist is empty.</p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            Browse Products
          </Link>
        </div>
      ) : !loaded ? (
        <div className="rounded-xl bg-white p-6 text-sm text-slate-500 shadow-sm ring-1 ring-slate-200">
          Loading wishlisted products...
        </div>
      ) : (
        <div className="divide-y divide-slate-200 rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
          {productIds.map((id) => {
            const product = products.find((p) => p.id === id);
            return (
              <div
                key={id}
                className="flex flex-wrap items-center justify-between gap-4 p-5"
              >
                <div>
                  <Link
                    href={`/products/${id}`}
                    className="font-semibold text-slate-900 hover:underline"
                  >
                    {product ? product.name : `Product #${id}`}
                  </Link>
                  {product && (
                    <p className="mt-1 text-sm text-slate-500">
                      ${product.price.toFixed(2)}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(id)}
                  className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
