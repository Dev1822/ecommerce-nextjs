"use client";

import Link from "next/link";
import { useCartStore } from "@/lib/stores/cart.store";

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const increaseQuantity = useCartStore((state) => state.increaseQuantity);
  const decreaseQuantity = useCartStore((state) => state.decreaseQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage items in your cart before checkout.
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
          >
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-600">Your cart is currently empty.</p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="divide-y divide-slate-200 rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
            {items.map((item) => {
              const subtotal = item.price * item.quantity;
              return (
                <div
                  key={item.productId}
                  className="flex flex-wrap items-center justify-between gap-4 p-5"
                >
                  <div>
                    <Link
                      href={`/products/${item.productId}`}
                      className="font-semibold text-slate-900 hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 text-sm text-slate-500">
                      ${item.price.toFixed(2)} each
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="inline-flex items-center rounded-lg border border-slate-300">
                      <button
                        type="button"
                        onClick={() => decreaseQuantity(item.productId)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="px-3 py-1 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        -
                      </button>
                      <span className="min-w-[2rem] text-center font-mono text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => increaseQuantity(item.productId)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="px-3 py-1 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        +
                      </button>
                    </div>

                    <span className="min-w-[5rem] text-right font-semibold text-slate-900">
                      ${subtotal.toFixed(2)}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <span className="text-lg font-semibold text-slate-900">
              Cart Total
            </span>
            <span className="text-2xl font-bold text-slate-900">
              ${total.toFixed(2)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
