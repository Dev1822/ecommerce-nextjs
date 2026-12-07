import { revalidatePath, revalidateTag } from "next/cache";
import { checkAdminAccess } from "@/lib/auth";
import {
  deleteProductService,
  findProductById,
  patchProductService,
  replaceProductService,
} from "@/lib/services/product.service";
import {
  productPatchSchema,
  productSchema,
} from "@/lib/validations/product.schema";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// GET /api/products/:id
export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await findProductById(id);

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
    const access = await checkAdminAccess(request);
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

    const updated = await replaceProductService(id, result.data);
    if (!updated) {
      return Response.json({ error: "Product not found." }, { status: 404 });
    }

    revalidateTag("products", "max");
    revalidateTag(`product-${id}`, "max");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/admin");

    return Response.json(updated, { status: 200 });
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
    const access = await checkAdminAccess(request);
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

    const updated = await patchProductService(id, result.data);
    if (!updated) {
      return Response.json({ error: "Product not found." }, { status: 404 });
    }

    revalidateTag("products", "max");
    revalidateTag(`product-${id}`, "max");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/admin");

    return Response.json(updated, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/products/[id] error:", error);
    return Response.json(
      { error: "Failed to patch product." },
      { status: 500 }
    );
  }
}

// DELETE /api/products/:id
export async function DELETE(request: Request, context: RouteContext) {
  try {
    const access = await checkAdminAccess(request);
    if (!access.authorized) {
      return Response.json({ error: access.error }, { status: access.status });
    }

    const { id } = await context.params;
    const deleted = await deleteProductService(id);

    if (!deleted) {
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
