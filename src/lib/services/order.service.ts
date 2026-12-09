import mongoose from "mongoose";
import { getCatalogProductById } from "@/lib/catalog";
import { connectToDatabase } from "@/lib/mongodb";
import {
  type ActorRole,
  canTransition,
  type OrderStatus,
  requiresReason,
} from "@/lib/order-status";
import { buildProductIdQuery } from "@/lib/serialize-product";
import type { ShippingAddressValues } from "@/lib/validations/checkout.schema";
import Cart from "@/models/Cart";
import Order from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";

export function calculateShippingFee(subtotal: number): number {
  if (subtotal <= 0 || subtotal >= 100) return 0;
  return 10;
}

export type PlaceOrderResult =
  | { ok: true; orderId: string; orderNumber: string }
  | { ok: false; error: string };

export async function placeOrderForUser(
  userId: string,
  shippingAddress: ShippingAddressValues
): Promise<PlaceOrderResult> {
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  const cartItems = Array.isArray(cart?.items) ? cart.items : [];

  if (cartItems.length === 0) {
    return { ok: false, error: "Your cart is empty." };
  }

  const orderItems: {
    productId: string;
    name: string;
    image: string;
    price: number;
    variant: string;
    quantity: number;
  }[] = [];

  for (const item of cartItems) {
    const product = await getCatalogProductById(String(item.productId));
    if (!product) {
      return {
        ok: false,
        error: `Product "${item.name}" is no longer available.`,
      };
    }

    if (product.stock < item.quantity) {
      return {
        ok: false,
        error: `Insufficient stock for "${product.name}". Only ${product.stock} left.`,
      };
    }

    orderItems.push({
      productId: product.id,
      name: product.name,
      image: product.images[0] ?? "/images/product-phone.svg",
      price: product.price,
      variant: String(item.variant || "Standard"),
      quantity: Number(item.quantity),
    });
  }

  const subtotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;
  const orderNumber = `NM-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

  for (const item of orderItems) {
    await Product.findOneAndUpdate(buildProductIdQuery(item.productId), {
      $inc: { stock: -item.quantity },
    });
  }

  const order = await Order.create({
    orderNumber,
    user: userId,
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    paymentMethod: "COD",
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: userId,
        role: "USER",
        note: "Order placed (Cash on Delivery)",
        changedAt: new Date(),
      },
    ],
  });

  await Cart.findOneAndUpdate({ user: userId }, { items: [] });

  return {
    ok: true,
    orderId: String(order._id),
    orderNumber,
  };
}

export type TransitionOrderResult =
  | { ok: true; status: OrderStatus; productIds: string[] }
  | { ok: false; code: 400 | 404 | 409; error: string };

export async function transitionOrderStatus(params: {
  orderId: string;
  actorId: string;
  actorRole: ActorRole;
  nextStatus: OrderStatus;
  reason?: string;
}): Promise<TransitionOrderResult> {
  const { orderId, actorId, actorRole, nextStatus, reason } = params;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return { ok: false, code: 404, error: "Order not found." };
  }

  await connectToDatabase();
  const order = await Order.findById(orderId).lean();

  if (!order) {
    return { ok: false, code: 404, error: "Order not found." };
  }

  if (actorRole === "USER" && String(order.user) !== actorId) {
    return { ok: false, code: 404, error: "Order not found." };
  }

  const currentStatus = order.status as OrderStatus;
  if (!canTransition(currentStatus, nextStatus, actorRole, order.deliveredAt)) {
    return {
      ok: false,
      code: 409,
      error: `Transition from ${currentStatus} to ${nextStatus} is not allowed.`,
    };
  }

  if (requiresReason(nextStatus) && (!reason || !reason.trim())) {
    return {
      ok: false,
      code: 400,
      error: "Please provide a reason for this status change.",
    };
  }

  const updateFields: Record<string, unknown> = {
    status: nextStatus,
  };
  if (nextStatus === "DELIVERED") {
    updateFields.deliveredAt = new Date();
  }

  const updated = await Order.findOneAndUpdate(
    { _id: orderId, status: currentStatus },
    {
      $set: updateFields,
      $push: {
        statusHistory: {
          status: nextStatus,
          changedBy: actorId,
          role: actorRole,
          note: reason?.trim() || undefined,
          changedAt: new Date(),
        },
      },
    },
    { new: true }
  ).lean();

  if (!updated) {
    return {
      ok: false,
      code: 409,
      error: "Order status changed concurrently. Please refresh and try again.",
    };
  }

  const items = Array.isArray(order.items)
    ? (order.items as { productId: string; quantity: number }[])
    : [];

  if (
    nextStatus === "CANCELLED" ||
    nextStatus === "REJECTED" ||
    nextStatus === "RETURNED"
  ) {
    for (const item of items) {
      await Product.findOneAndUpdate(
        buildProductIdQuery(String(item.productId)),
        { $inc: { stock: Number(item.quantity) } }
      );
    }
  }

  if (nextStatus === "DELIVERED") {
    await RevenueEntry.create({
      order: order._id,
      type: "SALE",
      amount: order.total,
    });
  } else if (nextStatus === "RETURNED") {
    await RevenueEntry.create({
      order: order._id,
      type: "REFUND",
      amount: -order.total,
    });
  }

  return {
    ok: true,
    status: nextStatus,
    productIds: items.map((i) => String(i.productId)),
  };
}
