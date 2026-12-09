"use client";

import Image from "next/image";
import Link from "next/link";
import { useCartStore } from "@/lib/stores/cart.store";

function computeShipping(subtotal: number): number {
  if (subtotal <= 0 || subtotal >= 100) return 0;
  return 10;
}

export default function CartPage() {
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const items = useCartStore((state) => state.items);
  const increaseQuantity = useCartStore((state) => state.increaseQuantity);
  const decreaseQuantity = useCartStore((state) => state.decreaseQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = computeShipping(subtotal);
  const total = subtotal + shippingFee;

  if (!hasHydrated) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-12">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Shopping Cart
        </h1>
        <div className="rounded-xl bg-white p-8 text-sm text-slate-500 shadow-sm ring-1 ring-slate-200">
          Loading cart...
        </div>
      </div>
    );
  }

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
              const itemSubtotal = item.price * item.quantity;
              return (
                <div
                  key={`${item.productId}-${item.variant}`}
                  className="flex flex-wrap items-center justify-between gap-4 p-5"
                >
                  <div className="flex items-center gap-4">
                    <Image
                      src={item.image || "/images/product-phone.svg"}
                      alt={item.name}
                      width={56}
                      height={56}
                      className="h-14 w-14 rounded-lg bg-slate-100 object-cover"
                    />
                    <div>
                      <Link
                        href={`/products/${item.productId}`}
                        className="font-semibold text-slate-900 hover:underline"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-slate-500">
                        Variant: {item.variant} &middot; ${item.price.toFixed(2)}{" "}
                        each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="inline-flex items-center rounded-lg border border-slate-300">
                      <button
                        type="button"
                        onClick={() =>
                          decreaseQuantity(item.productId, item.variant)
                        }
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
                        onClick={() =>
                          increaseQuantity(item.productId, item.variant)
                        }
                        aria-label={`Increase quantity of ${item.name}`}
                        className="px-3 py-1 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        +
                      </button>
                    </div>

                    <span className="min-w-[5rem] text-right font-semibold text-slate-900">
                      ${itemSubtotal.toFixed(2)}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeItem(item.productId, item.variant)}
                      className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-3 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span>Shipping (Free over $100)</span>
              <span>
                {shippingFee === 0 ? "Free" : `$${shippingFee.toFixed(2)}`}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 pt-3">
              <span className="text-lg font-semibold text-slate-900">
                Total
              </span>
              <span className="text-2xl font-bold text-slate-900">
                ${total.toFixed(2)}
              </span>
            </div>
            <div className="pt-2">
              <Link
                href="/checkout"
                className="block w-full rounded-lg bg-slate-900 px-5 py-3 text-center text-sm font-medium text-white transition-colors hover:bg-slate-700"
              >
                Proceed to Checkout
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
