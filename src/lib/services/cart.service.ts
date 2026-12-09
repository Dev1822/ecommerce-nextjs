import { getCatalogProductById } from "@/lib/catalog";
import { connectToDatabase } from "@/lib/mongodb";
import Cart from "@/models/Cart";

export type CartItemDTO = {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  maxStock?: number;
};

async function normalizeCartItems(
  rawItems: CartItemDTO[]
): Promise<CartItemDTO[]> {
  const merged = new Map<string, CartItemDTO>();

  for (const item of rawItems) {
    if (!item.productId || item.quantity < 1) continue;
    const product = await getCatalogProductById(item.productId);
    if (!product || product.stock <= 0) continue;

    const variant = item.variant || "Standard";
    const key = `${product.id}::${variant}`;
    const existing = merged.get(key);
    const nextQty = Math.min(
      product.stock,
      (existing?.quantity ?? 0) + Math.max(1, Math.floor(item.quantity))
    );

    merged.set(key, {
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0] ?? "/images/product-phone.svg",
      variant,
      quantity: nextQty,
      maxStock: product.stock,
    });
  }

  return Array.from(merged.values());
}

export async function getUserCart(userId: string): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || !Array.isArray(cart.items)) {
    return [];
  }

  const normalized = await normalizeCartItems(cart.items as CartItemDTO[]);
  if (normalized.length !== cart.items.length) {
    await Cart.findOneAndUpdate(
      { user: userId },
      { items: normalized },
      { upsert: true }
    );
  }
  return normalized;
}

export async function replaceUserCart(
  userId: string,
  items: CartItemDTO[]
): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const normalized = await normalizeCartItems(items);
  await Cart.findOneAndUpdate(
    { user: userId },
    { items: normalized },
    { upsert: true, new: true }
  );
  return normalized;
}

export async function mergeUserCart(
  userId: string,
  guestItems: CartItemDTO[]
): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const existing = await Cart.findOne({ user: userId }).lean();
  const dbItems = Array.isArray(existing?.items)
    ? (existing.items as CartItemDTO[])
    : [];

  const normalized = await normalizeCartItems([...dbItems, ...guestItems]);
  await Cart.findOneAndUpdate(
    { user: userId },
    { items: normalized },
    { upsert: true, new: true }
  );
  return normalized;
}

export async function clearUserCart(userId: string): Promise<void> {
  await connectToDatabase();
  await Cart.findOneAndUpdate({ user: userId }, { items: [] }, { upsert: true });
}
