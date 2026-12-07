"use client";

import { useWishlistStore } from "@/lib/stores/wishlist.store";

export default function WishlistButton({
  productId,
  compact = false,
}: {
  productId: string;
  compact?: boolean;
}) {
  const wishlisted = useWishlistStore((state) => state.isWishlisted(productId));
  const toggleItem = useWishlistStore((state) => state.toggleItem);

  return (
    <button
      type="button"
      onClick={() => toggleItem(productId)}
      aria-pressed={wishlisted}
      className={`rounded-lg border font-medium transition-colors ${
        compact ? "px-3 py-1.5 text-xs" : "px-4 py-2.5 text-sm"
      } ${
        wishlisted
          ? "border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100"
          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
      }`}
    >
      {wishlisted ? "Wishlisted" : "Add to Wishlist"}
    </button>
  );
}
