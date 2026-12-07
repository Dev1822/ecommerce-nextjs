import mongoose from "mongoose";
import { z } from "zod";
import { checkAdminAccess, getAuthenticatedUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const updateStatusSchema = z.object({
  status: z.enum(["pending", "processing", "shipped", "delivered", "cancelled"]),
});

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
    const order = await Order.findById(id).lean();

    if (!order) {
      return Response.json({ error: "Order not found." }, { status: 404 });
    }

    if (user.role !== "ADMIN" && String(order.userId) !== user.id) {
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

// PATCH /api/orders/:id (ADMIN only)
export async function PATCH(request: Request, context: RouteContext) {
  try {
    const access = await checkAdminAccess();
    if (!access.authorized) {
      return Response.json({ error: access.error }, { status: access.status });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: "Order not found." }, { status: 404 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: "Malformed JSON request body." },
        { status: 400 }
      );
    }

    const result = updateStatusSchema.safeParse(body);
    if (!result.success) {
      return Response.json({ error: "Invalid order status." }, { status: 400 });
    }

    await connectToDatabase();
    const order = await Order.findByIdAndUpdate(
      id,
      { status: result.data.status },
      { new: true }
    ).lean();

    if (!order) {
      return Response.json({ error: "Order not found." }, { status: 404 });
    }

    return Response.json({ order }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/orders/[id] error:", error);
    return Response.json(
      { error: "Failed to update order." },
      { status: 500 }
    );
  }
}
