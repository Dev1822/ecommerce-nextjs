"use client";

import { useEffect, useRef } from "react";
import { useCartStore } from "@/lib/stores/cart.store";

export default function CartSyncManager({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  const items = useCartStore((state) => state.items);
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const setItems = useCartStore((state) => state.setItems);
  const clearCart = useCartStore((state) => state.clearCart);

  const prevAuthRef = useRef<boolean>(isAuthenticated);
  const syncedOnLoginRef = useRef<boolean>(false);
  const skipNextPushRef = useRef<boolean>(false);

  useEffect(() => {
    if (!hasHydrated) return;

    const wasAuth = prevAuthRef.current;
    prevAuthRef.current = isAuthenticated;

    // On logout, clear local guest cart (DB cart remains saved for next login)
    if (wasAuth && !isAuthenticated) {
      syncedOnLoginRef.current = false;
      clearCart();
      return;
    }

    // On initial authenticated load or login transition, merge local cart with DB cart
    if (isAuthenticated && !syncedOnLoginRef.current) {
      syncedOnLoginRef.current = true;
      const localItems = useCartStore.getState().items;

      fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: localItems, merge: true }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.items) {
            skipNextPushRef.current = true;
            setItems(data.items);
          }
        })
        .catch(() => {});
    }
  }, [hasHydrated, isAuthenticated, setItems, clearCart]);

  // Keep DB cart in sync when authenticated user updates cart
  useEffect(() => {
    if (!hasHydrated || !isAuthenticated || !syncedOnLoginRef.current) return;

    if (skipNextPushRef.current) {
      skipNextPushRef.current = false;
      return;
    }

    fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items, merge: false }),
    }).catch(() => {});
  }, [items, hasHydrated, isAuthenticated]);

  return null;
}
