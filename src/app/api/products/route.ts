import { revalidatePath } from "next/cache";
import { checkAdminAccess } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { productSchema } from "@/lib/validations/product.schema";
import Product from "@/models/Product";

function serializeProduct(doc: {
  _id: unknown;
  name: string;
  description?: string;
  price: number;
  stock?: number;
  category?: string;
  imageUrl?: string;
}) {
  const id = String(doc._id);
  const stock = doc.stock ?? 0;
  const imageUrl = doc.imageUrl || "/images/product-phone.svg";

  return {
    id,
    name: doc.name,
    description: doc.description ?? "",
    price: doc.price,
    brand: "NovaMart",
    category: doc.category || "general",
    subCategory: "general",
    rating: 4.5,
    images: [imageUrl],
    stock,
    variants: [
      {
        id: `v-${id}-1`,
        name: "Standard",
        color: "Default",
        price: doc.price,
        stock,
      },
    ],
  };
}

// GET /api/products
export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");

    const filter =
      category && category !== "all"
        ? { category: new RegExp(`^${category}$`, "i") }
        : {};

    const docs = await Product.find(filter).sort({ createdAt: -1 }).lean();
    const products = docs.map((doc) => serializeProduct(doc));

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
      { product: serializeProduct(created) },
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
