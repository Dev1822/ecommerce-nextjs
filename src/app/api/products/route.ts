import { revalidatePath } from "next/cache";
import { checkAdminAccess } from "@/lib/auth";
import { getCatalogProducts } from "@/lib/catalog";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeMongoProduct } from "@/lib/serialize-product";
import { productSchema } from "@/lib/validations/product.schema";
import Product from "@/models/Product";

// GET /api/products
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") ?? undefined;
    const products = await getCatalogProducts(category);

    return Response.json(
      {
        products,
        pagination: {
          page: 1,
          limit: products.length || 24,
          totalItems: products.length,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      },
      { status: 200 }
    );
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
    const access = await checkAdminAccess();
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

    await connectToDatabase();

    const created = await Product.create({
      name: result.data.name,
      description: result.data.description,
      price: result.data.price,
      stock: result.data.stock,
      category: result.data.category,
      imageUrl: result.data.imageUrl,
    });

    revalidatePath("/products");
    revalidatePath("/admin");

    return Response.json(
      {
        product: serializeMongoProduct(
          created.toObject() as Record<string, unknown>
        ),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/products error:", error);
    return Response.json(
      { error: "Failed to create product." },
      { status: 500 }
    );
  }
}
