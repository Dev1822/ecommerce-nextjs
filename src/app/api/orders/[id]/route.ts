import mongoose from "mongoose";
import { getAuthenticatedUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// GET /api/orders/:id
export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return Response.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: "Order not found." }, { status: 404 });
    }

    await connectToDatabase();
    const order = await Order.findById(id).populate("user", "name email").lean();

    if (!order) {
      return Response.json({ error: "Order not found." }, { status: 404 });
    }

    const ownerId =
      order.user && typeof order.user === "object" && "_id" in order.user
        ? String((order.user as { _id: unknown })._id)
        : String(order.user);

    if (user.role !== "ADMIN" && ownerId !== user.id) {
      return Response.json({ error: "Forbidden." }, { status: 403 });
    }

    return Response.json({ order }, { status: 200 });
  } catch (error) {
    console.error("GET /api/orders/[id] error:", error);
    return Response.json(
      { error: "Failed to fetch order." },
      { status: 500 }
    );
  }
}
