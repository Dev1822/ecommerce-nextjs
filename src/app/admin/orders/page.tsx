import Link from "next/link";
import { connectToDatabase } from "@/lib/mongodb";
import {
  ORDER_STATUS_VALUES,
  type OrderStatus,
  STATUS_BADGE_CLASSES,
  STATUS_LABELS,
} from "@/lib/order-status";
import Order from "@/models/Order";
import User from "@/models/User";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
};

const PAGE_SIZE = 15;

export default async function AdminOrdersPage({ searchParams }: Props) {
  const { status = "PENDING", q = "", page = "1" } = await searchParams;
  const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);

  await connectToDatabase();

  const filter: Record<string, unknown> = {};
  if (status !== "ALL") {
    filter.status = status;
  }

  const trimmedQ = q.trim();
  if (trimmedQ) {
    const matchingUsers = await User.find({
      email: new RegExp(trimmedQ, "i"),
    })
      .select("_id")
      .lean();
    const userIds = matchingUsers.map((u) => u._id);
    filter.$or = [
      { orderNumber: new RegExp(trimmedQ, "i") },
      ...(userIds.length > 0 ? [{ user: { $in: userIds } }] : []),
    ];
  }

  const [totalItems, orders] = await Promise.all([
    Order.countDocuments(filter),
    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Admin — Orders
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {totalItems} matching orders.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          href="/admin/orders?status=ALL"
          className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
            status === "ALL"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
          }`}
        >
          All
        </Link>
        {ORDER_STATUS_VALUES.map((st) => (
          <Link
            key={st}
            href={`/admin/orders?status=${st}`}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              status === st
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
            }`}
          >
            {STATUS_LABELS[st]}
          </Link>
        ))}
      </div>

      <form className="flex flex-wrap gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <input type="hidden" name="status" value={status} />
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Search by order number or customer email..."
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          Search
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Order #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {orders.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-6 text-center text-slate-500"
                >
                  No orders found.
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const id = String(order._id);
                const u = order.user as unknown as
                  | { name?: string; email?: string }
                  | undefined;
                const st = order.status as OrderStatus;
                const itemCount = Array.isArray(order.items)
                  ? (order.items as { quantity?: number }[]).reduce(
                      (sum, i) => sum + Number(i.quantity ?? 0),
                      0
                    )
                  : 0;

                return (
                  <tr key={id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs">
                      <Link
                        href={`/admin/orders/${id}`}
                        className="font-semibold text-slate-900 hover:underline"
                      >
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">
                        {u?.name ?? "Customer"}
                      </p>
                      <p className="text-xs text-slate-500">{u?.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString()
                        : ""}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{itemCount}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      ${Number(order.total).toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          STATUS_BADGE_CLASSES[st] ??
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {STATUS_LABELS[st] ?? st}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span>
            Page {pageNum} of {totalPages}
          </span>
          <div className="flex gap-2">
            {pageNum > 1 && (
              <Link
                href={`/admin/orders?status=${status}&q=${encodeURIComponent(q)}&page=${pageNum - 1}`}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 hover:bg-slate-50"
              >
                Previous
              </Link>
            )}
            {pageNum < totalPages && (
              <Link
                href={`/admin/orders?status=${status}&q=${encodeURIComponent(q)}&page=${pageNum + 1}`}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 hover:bg-slate-50"
              >
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
