import { getProductReviews } from "@/lib/services/review.service";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// GET /api/products/:id/reviews
export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const reviews = await getProductReviews(id);
    return Response.json({ reviews }, { status: 200 });
  } catch (error) {
    console.error("GET /api/products/[id]/reviews error:", error);
    return Response.json(
      { error: "Failed to load reviews." },
      { status: 500 }
    );
  }
}
