import Link from "next/link";
import { redirect } from "next/navigation";
import { updateOrderStatusAction } from "@/app/admin/actions";
import { checkAdminAccess } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const access = await checkAdminAccess();

  if (!access.authorized && access.status === 401) {
    redirect("/login");
  }

  if (!access.authorized) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 px-6 py-12">
        <div
          role="alert"
          className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-red-200"
        >
          <h1 className="text-2xl font-bold text-red-700">Access Denied</h1>
          <p className="mt-2 text-sm text-slate-600">{access.error}</p>
        </div>
      </div>
    );
  }

  await connectToDatabase();
  const orders = await Order.find().sort({ createdAt: -1 }).lean();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Admin — Order Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage all customer orders ({orders.length} total).
          </p>
        </div>
        <Link
          href="/admin"
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Back to Products
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Order ID</th>
              <th className="px-4 py-3">User ID</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {orders.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-6 text-center text-slate-500"
                >
                  No orders found.
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const orderId = String(order._id);
                return (
                  <tr key={orderId}>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {orderId}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {String(order.userId)}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      ${order.total}
                    </td>
                    <td className="px-4 py-3 uppercase text-slate-700">
                      {order.status}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <form
                        action={updateOrderStatusAction}
                        className="inline-flex items-center gap-2"
                      >
                        <input type="hidden" name="orderId" value={orderId} />
                        <select
                          name="status"
                          defaultValue={order.status}
                          className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                        >
                          <option value="pending">pending</option>
                          <option value="processing">processing</option>
                          <option value="shipped">shipped</option>
                          <option value="delivered">delivered</option>
                          <option value="cancelled">cancelled</option>
                        </select>
                        <button
                          type="submit"
                          className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-700"
                        >
                          Save
                        </button>
                      </form>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
