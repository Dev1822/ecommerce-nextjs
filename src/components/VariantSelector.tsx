"use client";

import { useState } from "react";
import type { ProductVariant } from "@/types/product";

type Props = {
  variants: ProductVariant[];
};

export default function VariantSelector({ variants }: Props) {
  const [selectedId, setSelectedId] = useState<string>(variants[0]?.id ?? "");

  if (variants.length === 0) {
    return null;
  }

  const selectedVariant =
    variants.find((variant) => variant.id === selectedId) ?? variants[0];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-700">Select Variant</span>
        <span className="text-slate-500">
          Selected: <strong className="text-slate-900">{selectedVariant.name}</strong>
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {variants.map((variant) => {
          const isSelected = variant.id === selectedVariant.id;

          return (
            <button
              key={variant.id}
              type="button"
              onClick={() => setSelectedId(variant.id)}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                isSelected
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              {variant.name} (${variant.price})
            </button>
          );
        })}
      </div>

      <p className="text-xs text-slate-500">
        Color: {selectedVariant.color} &middot; Variant Stock:{" "}
        {selectedVariant.stock}
      </p>
    </div>
  );
}
