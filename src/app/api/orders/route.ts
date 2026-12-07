import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        name: z.string().min(1),
        price: z.number().min(0),
        quantity: z.number().int().min(1),
      })
    )
    .min(1, "Order must contain at least one item."),
});

// GET /api/orders
export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return Response.json({ error: "Unauthorized." }, { status: 401 });
    }

    await connectToDatabase();

    const filter = user.role === "ADMIN" ? {} : { userId: user.id };
    const orders = await Order.find(filter).sort({ createdAt: -1 }).lean();

    return Response.json({ orders }, { status: 200 });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return Response.json(
      { error: "Failed to fetch orders." },
      { status: 500 }
    );
  }
}

// POST /api/orders
export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return Response.json({ error: "Unauthorized." }, { status: 401 });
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

    const result = createOrderSchema.safeParse(body);
    if (!result.success) {
      return Response.json(
        {
          error: "Validation failed.",
          details: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const total = result.data.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    await connectToDatabase();

    const order = await Order.create({
      userId: user.id,
      items: result.data.items,
      total,
      status: "pending",
    });

    return Response.json({ order }, { status: 201 });
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return Response.json(
      { error: "Failed to create order." },
      { status: 500 }
    );
  }
}
