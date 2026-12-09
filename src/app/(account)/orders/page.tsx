import Link from "next/link";
import { redirect } from "next/navigation";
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
  searchParams: Promise<{ filter?: string }>;
};

const FILTER_TABS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
  { key: "returns", label: "Returns" },
] as const;

function buildStatusFilter(filterKey: string) {
  switch (filterKey) {
    case "active":
      return { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
    case "delivered":
      return "DELIVERED";
    case "cancelled":
      return { $in: ["CANCELLED", "REJECTED"] };
    case "returns":
      return { $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"] };
    default:
      return undefined;
  }
}

export default async function MyOrdersPage({ searchParams }: Props) {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login?callbackUrl=/orders");
  }

  const { filter = "all" } = await searchParams;
  const statusCondition = buildStatusFilter(filter);

  await connectToDatabase();
  const query: Record<string, unknown> = { user: user.id };
  if (statusCondition) {
    query.status = statusCondition;
  }

  const orders = await Order.find(query).sort({ createdAt: -1 }).lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          My Orders
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Track, cancel, or request returns for your orders.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => {
          const isActive = filter === tab.key;
          return (
            <Link
              key={tab.key}
              href={tab.key === "all" ? "/orders" : `/orders?filter=${tab.key}`}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {orders.length === 0 ? (
        <div className="rounded-xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-600">No orders found for this filter.</p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const id = String(order._id);
            const status = order.status as OrderStatus;
            const itemCount = Array.isArray(order.items)
              ? (order.items as { quantity?: number }[]).reduce(
                  (sum, i) => sum + Number(i.quantity ?? 0),
                  0
                )
              : 0;

            return (
              <Link
                key={id}
                href={`/orders/${id}`}
                className="block rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:ring-slate-400"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-sm font-semibold text-slate-900">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-slate-500">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString()
                        : ""}{" "}
                      &middot; {itemCount}{" "}
                      {itemCount === 1 ? "item" : "items"}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-slate-900">
                      ${Number(order.total).toFixed(2)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        STATUS_BADGE_CLASSES[status] ??
                        "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {STATUS_LABELS[status] ?? status}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
