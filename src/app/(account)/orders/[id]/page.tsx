import Link from "next/link";
import mongoose from "mongoose";
import { notFound, redirect } from "next/navigation";
import UserOrderActions from "@/components/orders/UserOrderActions";
import { getAuthenticatedUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import {
  type OrderStatus,
  STATUS_BADGE_CLASSES,
  STATUS_LABELS,
} from "@/lib/order-status";
import Order from "@/models/Order";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function OrderDetailPage({ params }: Props) {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login");
  }

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectToDatabase();
  const order = await Order.findById(id).lean();

  if (!order || String(order.user) !== user.id) {
    notFound();
  }

  const status = order.status as OrderStatus;
  const items = Array.isArray(order.items)
    ? (order.items as {
        productId: string;
        name: string;
        variant: string;
        price: number;
        quantity: number;
      }[])
    : [];
  const history = Array.isArray(order.statusHistory)
    ? (order.statusHistory as {
        status: string;
        role: string;
        note?: string;
        changedAt?: string | Date;
      }[])
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/orders"
            className="text-xs font-medium text-slate-500 hover:underline"
          >
            &larr; Back to My Orders
          </Link>
          <h1 className="mt-1 font-mono text-2xl font-bold text-slate-900">
            {order.orderNumber}
          </h1>
          <p className="text-xs text-slate-500">
            Placed on{" "}
            {order.createdAt
              ? new Date(order.createdAt).toLocaleString()
              : "N/A"}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            STATUS_BADGE_CLASSES[status] ?? "bg-slate-100 text-slate-700"
          }`}
        >
          {STATUS_LABELS[status] ?? status}
        </span>
      </div>

      <UserOrderActions
        orderId={String(order._id)}
        currentStatus={status}
        deliveredAt={order.deliveredAt ? new Date(order.deliveredAt).toISOString() : null}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Items</h2>
          <ul className="divide-y divide-slate-200 text-sm">
            {items.map((item, idx) => (
              <li
                key={`${item.productId}-${idx}`}
                className="flex justify-between gap-2 py-2"
              >
                <div>
                  <Link
                    href={`/products/${item.productId}`}
                    className="font-medium text-slate-900 hover:underline"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {item.variant} &times; {item.quantity} ($
                    {Number(item.price).toFixed(2)} each)
                  </p>
                </div>
                <span className="font-medium text-slate-900">
                  ${(Number(item.price) * Number(item.quantity)).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
          <div className="space-y-1 border-t border-slate-200 pt-3 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>${Number(order.subtotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span>
                {Number(order.shippingFee) === 0
                  ? "Free"
                  : `$${Number(order.shippingFee).toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
              <span>Total ({order.paymentMethod})</span>
              <span>${Number(order.total).toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-2 rounded-xl bg-white p-6 text-sm shadow-sm ring-1 ring-slate-200">
            <h2 className="text-base font-semibold text-slate-900">
              Shipping Address
            </h2>
            <p className="font-medium text-slate-900">
              {order.shippingAddress?.fullName}
            </p>
            <p className="text-slate-600">{order.shippingAddress?.phone}</p>
            <p className="text-slate-600">
              {order.shippingAddress?.addressLine}
            </p>
            <p className="text-slate-600">
              {order.shippingAddress?.city}, {order.shippingAddress?.state}{" "}
              {order.shippingAddress?.pincode}
            </p>
          </div>

          <div className="space-y-3 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-base font-semibold text-slate-900">
              Status Timeline
            </h2>
            <ol className="space-y-3 text-sm">
              {history.map((entry, index) => (
                <li
                  key={index}
                  className="border-l-2 border-slate-300 pl-3"
                >
                  <p className="font-semibold text-slate-900">
                    {STATUS_LABELS[entry.status as OrderStatus] ?? entry.status}
                  </p>
                  {entry.note && (
                    <p className="text-xs text-slate-600">{entry.note}</p>
                  )}
                  <p className="text-xs text-slate-400">
                    {entry.role} &middot;{" "}
                    {entry.changedAt
                      ? new Date(entry.changedAt).toLocaleString()
                      : ""}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
