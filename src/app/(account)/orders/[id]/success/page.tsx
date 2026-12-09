import Link from "next/link";
import mongoose from "mongoose";
import { notFound, redirect } from "next/navigation";
import ClearCartOnSuccess from "@/components/orders/ClearCartOnSuccess";
import { getAuthenticatedUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function OrderSuccessPage({ params }: Props) {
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

  const items = Array.isArray(order.items)
    ? (order.items as {
        name: string;
        variant: string;
        price: number;
        quantity: number;
      }[])
    : [];

  return (
    <div className="space-y-6 rounded-xl bg-white p-8 shadow-sm ring-1 ring-emerald-200">
      <ClearCartOnSuccess />

      <div className="space-y-2">
        <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
          Order Confirmed
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Thank you for your order!
        </h1>
        <p className="text-sm text-slate-600">
          Order Number:{" "}
          <span className="font-mono font-semibold text-slate-900">
            {order.orderNumber}
          </span>{" "}
          &middot; Status: <strong>Pending</strong>
        </p>
      </div>

      <div className="grid gap-6 border-t border-slate-200 pt-6 md:grid-cols-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Items</h2>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            {items.map((item, idx) => (
              <li key={idx}>
                {item.name} ({item.variant}) &times; {item.quantity} — $
                {(Number(item.price) * Number(item.quantity)).toFixed(2)}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-base font-bold text-slate-900">
            Total: ${Number(order.total).toFixed(2)} ({order.paymentMethod})
          </p>
        </div>

        <div className="text-sm text-slate-600">
          <h2 className="font-semibold text-slate-900">Shipping Address</h2>
          <p className="mt-1">{order.shippingAddress?.fullName}</p>
          <p>{order.shippingAddress?.phone}</p>
          <p>{order.shippingAddress?.addressLine}</p>
          <p>
            {order.shippingAddress?.city}, {order.shippingAddress?.state}{" "}
            {order.shippingAddress?.pincode}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <Link
          href={`/orders/${String(order._id)}`}
          className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-700"
        >
          View Order
        </Link>
        <Link
          href="/products"
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
