"use client";

import { useState } from "react";
import { useCartStore } from "@/lib/stores/cart.store";

type Props = {
  productId: string;
  productName: string;
  price: number;
  compact?: boolean;
};

export default function AddToCartButton({
  productId,
  productName,
  price,
  compact = false,
}: Props) {
  const addItem = useCartStore((state) => state.addItem);
  const [added, setAdded] = useState(false);

  function handleAddToCart() {
    addItem({ productId, name: productName, price });
    setAdded(true);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleAddToCart}
        className={`rounded-lg bg-slate-900 font-medium text-white transition-colors hover:bg-slate-700 ${
          compact ? "px-3 py-1.5 text-xs" : "px-5 py-2.5 text-sm"
        }`}
      >
        {compact ? "Add to Cart" : `Add to Cart — $${price}`}
      </button>
      {!compact && added && (
        <span className="text-sm font-medium text-emerald-700">
          Added {productName} to cart!
        </span>
      )}
    </div>
  );
}
