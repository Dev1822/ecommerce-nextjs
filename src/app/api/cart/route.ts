import { getAuthenticatedUser } from "@/lib/auth";
import {
  type CartItemDTO,
  getUserCart,
  mergeUserCart,
  replaceUserCart,
} from "@/lib/services/cart.service";

// GET /api/cart
export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return Response.json({ error: "Unauthorized." }, { status: 401 });
    }

    const items = await getUserCart(user.id);
    return Response.json({ items }, { status: 200 });
  } catch (error) {
    console.error("GET /api/cart error:", error);
    return Response.json({ error: "Failed to load cart." }, { status: 500 });
  }
}

// PUT /api/cart
export async function PUT(request: Request) {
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

    const payload = body as { items?: unknown; merge?: boolean };
    if (!Array.isArray(payload.items)) {
      return Response.json(
        { error: "items must be an array." },
        { status: 400 }
      );
    }

    const rawItems = payload.items as CartItemDTO[];
    const items = payload.merge
      ? await mergeUserCart(user.id, rawItems)
      : await replaceUserCart(user.id, rawItems);

    return Response.json({ items }, { status: 200 });
  } catch (error) {
    console.error("PUT /api/cart error:", error);
    return Response.json({ error: "Failed to update cart." }, { status: 500 });
  }
}
