import { Suspense } from "react";
import Link from "next/link";
import {
  type OrderStatus,
  STATUS_BADGE_CLASSES,
  STATUS_LABELS,
} from "@/lib/order-status";
import { getAdminDashboardStats } from "@/lib/services/stats.service";

export const dynamic = "force-dynamic";

async function DashboardOverview() {
  const stats = await getAdminDashboardStats();

  const orderCards = [
    { label: "Total Orders", value: stats.orders.total },
    { label: "Pending Orders", value: stats.orders.pending },
    { label: "In Progress", value: stats.orders.inProgress },
    { label: "Delivered", value: stats.orders.delivered },
    { label: "Cancelled / Rejected", value: stats.orders.cancelledOrRejected },
    { label: "Return Requests", value: stats.orders.returnRequested },
  ];

  const revenueCards = [
    { label: "Today's Revenue", value: stats.revenue.today },
    { label: "Yesterday's Revenue", value: stats.revenue.yesterday },
    { label: "This Week", value: stats.revenue.thisWeek },
    { label: "Last Week", value: stats.revenue.lastWeek },
    { label: "Total Revenue", value: stats.revenue.total },
  ];

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Order Statistics
        </h2>
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {orderCards.map((card) => (
            <div
              key={card.label}
              className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
            >
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {card.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Revenue Ledger
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {revenueCards.map((card) => (
            <div
              key={card.label}
              className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
            >
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className="mt-2 text-2xl font-bold text-emerald-700">
                ${card.value.toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="space-y-3 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs font-medium text-slate-600 hover:underline"
            >
              View All &rarr;
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="text-sm text-slate-500">No orders placed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-2 pr-3">Order</th>
                    <th className="py-2 pr-3">Customer</th>
                    <th className="py-2 pr-3">Total</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="py-2 pr-3 font-mono text-xs">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="font-semibold text-slate-900 hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="py-2 pr-3 text-slate-600">
                        {order.customerName}
                      </td>
                      <td className="py-2 pr-3 font-medium text-slate-900">
                        ${order.total.toFixed(2)}
                      </td>
                      <td className="py-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            STATUS_BADGE_CLASSES[order.status as OrderStatus] ??
                            "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {STATUS_LABELS[order.status as OrderStatus] ??
                            order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="space-y-6">
          <section className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <p className="text-xs text-slate-500">Active Products</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {stats.counts.products}
              </p>
            </div>
            <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <p className="text-xs text-slate-500">Customers</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {stats.counts.customers}
              </p>
            </div>
          </section>

          <section className="space-y-3 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-base font-semibold text-slate-900">
              Low-Stock Products (&le; 5)
            </h2>
            {stats.lowStockProducts.length === 0 ? (
              <p className="text-sm text-slate-500">
                All products have healthy stock levels.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 text-sm">
                {stats.lowStockProducts.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between py-2"
                  >
                    <Link
                      href={`/admin/products/${p.id}/edit`}
                      className="font-medium text-slate-900 hover:underline"
                    >
                      {p.name}
                    </Link>
                    <span className="rounded bg-red-50 px-2 py-0.5 font-mono text-xs font-semibold text-red-700">
                      {p.stock} left
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Store performance, revenue ledger, and order overview.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/orders"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Manage Orders
          </Link>
          <Link
            href="/admin/products/new"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            + Add Product
          </Link>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl bg-white p-8 text-sm text-slate-500 shadow-sm">
            Loading dashboard statistics...
          </div>
        }
      >
        <DashboardOverview />
      </Suspense>
    </div>
  );
}
