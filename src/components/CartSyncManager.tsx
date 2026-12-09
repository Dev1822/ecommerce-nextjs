"use client";

import { useEffect, useRef } from "react";
import { useCartStore } from "@/lib/stores/cart.store";

const SYNC_KEY = "novamart-cart-synced";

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
  const readyToPushRef = useRef<boolean>(false);
  const skipNextPushRef = useRef<boolean>(false);

  useEffect(() => {
    if (!hasHydrated) return;

    const wasAuth = prevAuthRef.current;
    prevAuthRef.current = isAuthenticated;

    // On logout, clear local guest cart and sync flag (DB cart stays saved)
    if (wasAuth && !isAuthenticated) {
      readyToPushRef.current = false;
      if (typeof window !== "undefined") {
        window.sessionStorage.removeItem(SYNC_KEY);
      }
      clearCart();
      return;
    }

    if (isAuthenticated && !readyToPushRef.current) {
      readyToPushRef.current = true;
      const alreadyMerged =
        typeof window !== "undefined" &&
        window.sessionStorage.getItem(SYNC_KEY) === "1";

      if (alreadyMerged) {
        // Already merged for this login session — just read DB cart (no merge)
        fetch("/api/cart")
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (data?.items) {
              skipNextPushRef.current = true;
              setItems(data.items);
            }
          })
          .catch(() => {});
      } else {
        // First authenticated sync: merge guest localStorage cart with DB cart
        const localItems = useCartStore.getState().items;
        fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: localItems, merge: true }),
        })
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (typeof window !== "undefined") {
              window.sessionStorage.setItem(SYNC_KEY, "1");
            }
            if (data?.items) {
              skipNextPushRef.current = true;
              setItems(data.items);
            }
          })
          .catch(() => {});
      }
    }
  }, [hasHydrated, isAuthenticated, setItems, clearCart]);

  // Keep DB cart in sync when authenticated user updates cart
  useEffect(() => {
    if (!hasHydrated || !isAuthenticated || !readyToPushRef.current) return;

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
