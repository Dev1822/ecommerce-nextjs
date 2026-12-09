import { revalidatePath, revalidateTag } from "next/cache";
import { checkAdminAccess } from "@/lib/auth";
import { getCatalogProductById } from "@/lib/catalog";
import { connectToDatabase } from "@/lib/mongodb";
import {
  buildProductIdQuery,
  serializeMongoProduct,
} from "@/lib/serialize-product";
import {
  productPatchSchema,
  productSchema,
} from "@/lib/validations/product.schema";
import Product from "@/models/Product";
import Order from "@/models/Order";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// GET /api/products/:id
export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await getCatalogProductById(id);

    if (!product) {
      return Response.json({ error: "Product not found." }, { status: 404 });
    }

    return Response.json(product, { status: 200 });
  } catch (error) {
    console.error("GET /api/products/[id] error:", error);
    return Response.json(
      { error: "Failed to fetch product." },
      { status: 500 }
    );
  }
}

// PUT /api/products/:id
export async function PUT(request: Request, context: RouteContext) {
  try {
    const access = await checkAdminAccess();
    if (!access.authorized) {
      return Response.json({ error: access.error }, { status: access.status });
    }

    const { id } = await context.params;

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
    const updated = await Product.findOneAndUpdate(
      buildProductIdQuery(id),
      {
        name: result.data.name,
        description: result.data.description,
        price: result.data.price,
        category: result.data.category,
        stock: result.data.stock,
        imageUrl: result.data.imageUrl,
      },
      { new: true }
    ).lean();

    if (!updated) {
      return Response.json({ error: "Product not found." }, { status: 404 });
    }

    revalidateTag("products", "max");
    revalidateTag(`product-${id}`, "max");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/admin");

    return Response.json(
      serializeMongoProduct(updated as Record<string, unknown>),
      { status: 200 }
    );
  } catch (error) {
    console.error("PUT /api/products/[id] error:", error);
    return Response.json(
      { error: "Failed to update product." },
      { status: 500 }
    );
  }
}

// PATCH /api/products/:id
export async function PATCH(request: Request, context: RouteContext) {
  try {
    const access = await checkAdminAccess();
    if (!access.authorized) {
      return Response.json({ error: access.error }, { status: access.status });
    }

    const { id } = await context.params;

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: "Malformed JSON request body." },
        { status: 400 }
      );
    }

    const result = productPatchSchema.safeParse(body);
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
    const updated = await Product.findOneAndUpdate(
      buildProductIdQuery(id),
      result.data,
      { new: true }
    ).lean();

    if (!updated) {
      return Response.json({ error: "Product not found." }, { status: 404 });
    }

    revalidateTag("products", "max");
    revalidateTag(`product-${id}`, "max");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/admin");

    return Response.json(
      serializeMongoProduct(updated as Record<string, unknown>),
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH /api/products/[id] error:", error);
    return Response.json(
      { error: "Failed to patch product." },
      { status: 500 }
    );
  }
}

// DELETE /api/products/:id
export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const access = await checkAdminAccess();
    if (!access.authorized) {
      return Response.json({ error: access.error }, { status: access.status });
    }

    const { id } = await context.params;
    await connectToDatabase();
    const hasOrders = await Order.exists({ "items.productId": id });

    const result = hasOrders
      ? await Product.findOneAndUpdate(buildProductIdQuery(id), {
          $set: { isActive: false },
        })
      : await Product.findOneAndDelete(buildProductIdQuery(id));

    if (!result) {
      return Response.json({ error: "Product not found." }, { status: 404 });
    }

    revalidateTag("products", "max");
    revalidateTag(`product-${id}`, "max");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/admin");

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("DELETE /api/products/[id] error:", error);
    return Response.json(
      { error: "Failed to delete product." },
      { status: 500 }
    );
  }
}
