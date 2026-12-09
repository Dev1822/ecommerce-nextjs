import { getRevenueDateRanges } from "@/lib/date-ranges";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import User from "@/models/User";

export async function getAdminDashboardStats() {
  await connectToDatabase();
  const ranges = getRevenueDateRanges();

  const [
    totalOrders,
    pendingOrders,
    inProgressOrders,
    deliveredOrders,
    cancelledOrRejectedOrders,
    returnRequestedOrders,
    totalProducts,
    totalCustomers,
    lowStockProducts,
    recentOrders,
    revenueAgg,
  ] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ status: "PENDING" }),
    Order.countDocuments({ status: { $in: ["CONFIRMED", "SHIPPED"] } }),
    Order.countDocuments({ status: "DELIVERED" }),
    Order.countDocuments({ status: { $in: ["CANCELLED", "REJECTED"] } }),
    Order.countDocuments({ status: "RETURN_REQUESTED" }),
    Product.countDocuments({ isActive: { $ne: false } }),
    User.countDocuments({ role: "USER" }),
    Product.find({ isActive: { $ne: false }, stock: { $lte: 5 } })
      .select("name stock price category")
      .limit(10)
      .lean(),
    Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    RevenueEntry.aggregate<{
      _id: null;
      today: number;
      yesterday: number;
      thisWeek: number;
      lastWeek: number;
      total: number;
    }>([
      {
        $group: {
          _id: null,
          today: {
            $sum: {
              $cond: [{ $gte: ["$createdAt", ranges.todayStart] }, "$amount", 0],
            },
          },
          yesterday: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$createdAt", ranges.yesterdayStart] },
                    { $lt: ["$createdAt", ranges.todayStart] },
                  ],
                },
                "$amount",
                0,
              ],
            },
          },
          thisWeek: {
            $sum: {
              $cond: [
                { $gte: ["$createdAt", ranges.thisWeekStart] },
                "$amount",
                0,
              ],
            },
          },
          lastWeek: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$createdAt", ranges.lastWeekStart] },
                    { $lt: ["$createdAt", ranges.thisWeekStart] },
                  ],
                },
                "$amount",
                0,
              ],
            },
          },
          total: { $sum: "$amount" },
        },
      },
    ]),
  ]);

  const rev = revenueAgg[0] ?? {
    today: 0,
    yesterday: 0,
    thisWeek: 0,
    lastWeek: 0,
    total: 0,
  };

  return {
    orders: {
      total: totalOrders,
      pending: pendingOrders,
      inProgress: inProgressOrders,
      delivered: deliveredOrders,
      cancelledOrRejected: cancelledOrRejectedOrders,
      returnRequested: returnRequestedOrders,
    },
    revenue: {
      today: rev.today,
      yesterday: rev.yesterday,
      thisWeek: rev.thisWeek,
      lastWeek: rev.lastWeek,
      total: rev.total,
    },
    counts: {
      products: totalProducts,
      customers: totalCustomers,
    },
    lowStockProducts: lowStockProducts.map((p) => ({
      id: String(p._id),
      name: String(p.name),
      stock: Number(p.stock ?? 0),
    })),
    recentOrders: recentOrders.map((o) => {
      const u = o.user as unknown as { name?: string; email?: string } | null;
      return {
        id: String(o._id),
        orderNumber: String(o.orderNumber),
        customerName: u?.name ?? "Customer",
        customerEmail: u?.email ?? "",
        total: Number(o.total),
        status: String(o.status),
        createdAt: o.createdAt ? new Date(o.createdAt).toISOString() : "",
      };
    }),
  };
}
