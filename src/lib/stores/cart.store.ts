import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  maxStock?: number;
};

type CartStore = {
  items: CartItem[];
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  setItems: (items: CartItem[]) => void;
  addItem: (
    item: Omit<CartItem, "quantity" | "image" | "variant"> & {
      image?: string;
      variant?: string;
    },
    quantity?: number
  ) => void;
  removeItem: (productId: string, variant?: string) => void;
  increaseQuantity: (productId: string, variant?: string) => void;
  decreaseQuantity: (productId: string, variant?: string) => void;
  clearCart: () => void;
};

function matchesItem(item: CartItem, productId: string, variant = "Standard") {
  return item.productId === productId && (item.variant || "Standard") === variant;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      hasHydrated: false,

      setHasHydrated: (value) => set({ hasHydrated: value }),

      setItems: (items) => set({ items }),

      addItem: (item, quantity = 1) =>
        set((state) => {
          const variant = item.variant || "Standard";
          const image = item.image || "/images/product-phone.svg";
          const existing = state.items.find((i) =>
            matchesItem(i, item.productId, variant)
          );

          if (existing) {
            const cap = item.maxStock ?? existing.maxStock ?? 99;
            return {
              items: state.items.map((i) =>
                matchesItem(i, item.productId, variant)
                  ? {
                      ...i,
                      maxStock: item.maxStock ?? i.maxStock,
                      quantity: Math.min(cap, Math.max(1, i.quantity + quantity)),
                    }
                  : i
              ),
            };
          }

          const cap = item.maxStock ?? 99;
          return {
            items: [
              ...state.items,
              {
                productId: item.productId,
                name: item.name,
                price: item.price,
                image,
                variant,
                maxStock: item.maxStock,
                quantity: Math.min(cap, Math.max(1, quantity)),
              },
            ],
          };
        }),

      removeItem: (productId, variant = "Standard") =>
        set((state) => ({
          items: state.items.filter(
            (i) => !matchesItem(i, productId, variant)
          ),
        })),

      increaseQuantity: (productId, variant = "Standard") =>
        set((state) => ({
          items: state.items.map((i) => {
            if (!matchesItem(i, productId, variant)) return i;
            const cap = i.maxStock ?? 99;
            return { ...i, quantity: Math.min(cap, i.quantity + 1) };
          }),
        })),

      decreaseQuantity: (productId, variant = "Standard") =>
        set((state) => ({
          items: state.items.map((i) => {
            if (!matchesItem(i, productId, variant)) return i;
            return { ...i, quantity: Math.max(1, i.quantity - 1) };
          }),
        })),

      clearCart: () => set({ items: [] }),
    }),
    {
      name: "novamart-cart",
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
