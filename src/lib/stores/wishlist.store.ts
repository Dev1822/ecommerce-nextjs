import { create } from "zustand";

type WishlistStore = {
  productIds: string[];
  addItem: (productId: string) => void;
  removeItem: (productId: string) => void;
  toggleItem: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
};

export const useWishlistStore = create<WishlistStore>((set, get) => ({
  productIds: [],

  addItem: (productId) =>
    set((state) =>
      state.productIds.includes(productId)
        ? state
        : { productIds: [...state.productIds, productId] }
    ),

  removeItem: (productId) =>
    set((state) => ({
      productIds: state.productIds.filter((id) => id !== productId),
    })),

  toggleItem: (productId) => {
    const exists = get().productIds.includes(productId);
    if (exists) {
      get().removeItem(productId);
    } else {
      get().addItem(productId);
    }
  },

  isWishlisted: (productId) => get().productIds.includes(productId),
}));
