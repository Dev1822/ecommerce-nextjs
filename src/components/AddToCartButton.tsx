"use client";

import { useState } from "react";
import { useCartStore } from "@/lib/stores/cart.store";

type Props = {
  productId: string;
  productName: string;
  price: number;
  image?: string;
  variant?: string;
  maxStock?: number;
  compact?: boolean;
};

export default function AddToCartButton({
  productId,
  productName,
  price,
  image = "/images/product-phone.svg",
  variant = "Standard",
  maxStock,
  compact = false,
}: Props) {
  const addItem = useCartStore((state) => state.addItem);
  const [added, setAdded] = useState(false);

  const outOfStock = typeof maxStock === "number" && maxStock <= 0;

  function handleAddToCart() {
    if (outOfStock) return;
    addItem({ productId, name: productName, price, image, variant, maxStock });
    setAdded(true);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={outOfStock}
        onClick={handleAddToCart}
        className={`rounded-lg font-medium text-white transition-colors disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600 ${
          compact ? "px-3 py-1.5 text-xs" : "px-5 py-2.5 text-sm"
        } bg-slate-900 hover:bg-slate-700`}
      >
        {outOfStock
          ? "Out of Stock"
          : compact
            ? "Add to Cart"
            : `Add to Cart — $${price}`}
      </button>
      {!compact && added && !outOfStock && (
        <span className="text-sm font-medium text-emerald-700">
          Added {productName} to cart!
        </span>
      )}
    </div>
  );
}
