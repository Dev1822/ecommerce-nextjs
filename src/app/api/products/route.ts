import { revalidatePath, revalidateTag } from "next/cache";
import { checkAdminAccess } from "@/lib/auth";
import {
  createProductService,
  listProducts,
} from "@/lib/services/product.service";
import { productSchema } from "@/lib/validations/product.schema";

// GET /api/products?category=electronics&subCategory=earphone&search=...&sort=price&page=1
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") ?? undefined;
    const subCategory = searchParams.get("subCategory") ?? undefined;
    const search = searchParams.get("search") ?? undefined;
    const sort = searchParams.get("sort") ?? undefined;
    const page = searchParams.get("page") ?? undefined;
    const limit = searchParams.get("limit") ?? undefined;

    const result = await listProducts({
      category,
      subCategory,
      search,
      sort,
      page,
      limit,
    });

    return Response.json(result, { status: 200 });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return Response.json(
      { error: "Failed to fetch products." },
      { status: 500 }
    );
  }
}

// POST /api/products
export async function POST(request: Request) {
  try {
    const access = await checkAdminAccess(request);
    if (!access.authorized) {
      return Response.json({ error: access.error }, { status: access.status });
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

    const result = productSchema.safeParse(body);
    if (!result.success) {
      return Response.json(
        {
          error: "Validation failed.",
          details: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const created = await createProductService(result.data);

    revalidateTag("products", "max");
    revalidatePath("/products");
    revalidatePath("/admin");

    return Response.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/products error:", error);
    return Response.json(
      { error: "Failed to create product." },
      { status: 500 }
    );
  }
}
