import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";

export default async function DashboardOrdersPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  await connectToDatabase();
  const orders = await Order.find({ userId: session.user.id })
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="space-y-6 rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          My Orders
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Showing orders placed by {session.user.email}.
        </p>
      </div>

      {orders.length === 0 ? (
        <p className="text-sm text-slate-500">
          You have not placed any orders yet.
        </p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={String(order._id)}
              className="rounded-lg border border-slate-200 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-slate-500">
                  Order #{String(order._id)}
                </span>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium uppercase text-slate-700">
                  {order.status}
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-900">
                Total: ${order.total}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
