"use client";

import { useState } from "react";

type Props = {
  maxStock?: number;
};

export default function QuantitySelector({ maxStock }: Props) {
  const [quantity, setQuantity] = useState(1);

  function handleDecrease() {
    setQuantity((prev) => Math.max(1, prev - 1));
  }

  function handleIncrease() {
    setQuantity((prev) =>
      typeof maxStock === "number" ? Math.min(maxStock, prev + 1) : prev + 1
    );
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-medium text-slate-700">Quantity</span>
      <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
        <button
          type="button"
          onClick={handleDecrease}
          disabled={quantity <= 1}
          aria-label="Decrease quantity"
          className="px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          -
        </button>
        <span className="min-w-[2.5rem] text-center font-mono text-sm font-semibold text-slate-900">
          {quantity}
        </span>
        <button
          type="button"
          onClick={handleIncrease}
          disabled={typeof maxStock === "number" && quantity >= maxStock}
          aria-label="Increase quantity"
          className="px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          +
        </button>
      </div>
    </div>
  );
}
