"use client";

import { useState } from "react";

type Props = {
  productId: string;
  productName: string;
  price: number;
};

export default function AddToCartButton({
  productId,
  productName,
  price,
}: Props) {
  const [added, setAdded] = useState(false);

  function handleAddToCart() {
    setAdded(true);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={handleAddToCart}
        className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700"
      >
        Add to Cart — ${price}
      </button>
      {added && (
        <span className="text-sm font-medium text-emerald-700">
          Added {productName} (#{productId}) to cart!
        </span>
      )}
    </div>
  );
}
