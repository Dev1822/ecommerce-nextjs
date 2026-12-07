"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { checkAdminAccess } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { buildProductIdQuery } from "@/lib/serialize-product";
import { productSchema } from "@/lib/validations/product.schema";
import Order from "@/models/Order";
import Product from "@/models/Product";

export type ProductFormFieldValues = {
  name: string;
  description: string;
  price: string;
  category: string;
  stock: string;
  imageUrl: string;
};

export type ProductActionState = {
  success?: boolean;
  message?: string;
  errors?: Partial<Record<keyof ProductFormFieldValues, string>>;
  values?: ProductFormFieldValues;
};

export type DeleteActionState = {
  error?: string;
};

function extractFormValues(formData: FormData): ProductFormFieldValues {
  return {
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
    price: String(formData.get("price") ?? ""),
    category: String(formData.get("category") ?? ""),
    stock: String(formData.get("stock") ?? ""),
    imageUrl: String(formData.get("imageUrl") ?? ""),
  };
}

function validateFormValues(values: ProductFormFieldValues) {
  const parsedPrice =
    values.price.trim() === "" ? Number.NaN : Number(values.price);
  const parsedStock =
    values.stock.trim() === "" ? Number.NaN : Number(values.stock);

  return productSchema.safeParse({
    name: values.name,
    description: values.description,
    price: parsedPrice,
    category: values.category,
    stock: parsedStock,
    imageUrl: values.imageUrl,
  });
}

export async function createProductAction(
  _prevState: ProductActionState,
  formData: FormData
): Promise<ProductActionState> {
  const values = extractFormValues(formData);

  const access = await checkAdminAccess();
  if (!access.authorized) {
    return {
      success: false,
      message: access.error,
      values,
    };
  }

  const result = validateFormValues(values);
  if (!result.success) {
    const fieldErrors = result.error.flatten().fieldErrors;
    return {
      success: false,
      message: "Please fix the validation errors below.",
      errors: {
        name: fieldErrors.name?.[0],
        description: fieldErrors.description?.[0],
        price: fieldErrors.price?.[0],
        category: fieldErrors.category?.[0],
        stock: fieldErrors.stock?.[0],
        imageUrl: fieldErrors.imageUrl?.[0],
      },
      values,
    };
  }

  try {
    await connectToDatabase();
    await Product.create({
      name: result.data.name,
      description: result.data.description,
      price: result.data.price,
      category: result.data.category,
      stock: result.data.stock,
      imageUrl: result.data.imageUrl,
    });
  } catch {
    return {
      success: false,
      message: "Unable to save the product right now. Please try again.",
      values,
    };
  }

  revalidateTag("products", "max");
  revalidatePath("/products");
  revalidatePath("/admin");

  return {
    success: true,
    message: `Product "${result.data.name}" created successfully.`,
  };
}

export async function updateProductAction(
  id: string,
  _prevState: ProductActionState,
  formData: FormData
): Promise<ProductActionState> {
  const values = extractFormValues(formData);

  const access = await checkAdminAccess();
  if (!access.authorized) {
    return {
      success: false,
      message: access.error,
      values,
    };
  }

  const result = validateFormValues(values);
  if (!result.success) {
    const fieldErrors = result.error.flatten().fieldErrors;
    return {
      success: false,
      message: "Please fix the validation errors below.",
      errors: {
        name: fieldErrors.name?.[0],
        description: fieldErrors.description?.[0],
        price: fieldErrors.price?.[0],
        category: fieldErrors.category?.[0],
        stock: fieldErrors.stock?.[0],
        imageUrl: fieldErrors.imageUrl?.[0],
      },
      values,
    };
  }

  let updated = null;
  try {
    await connectToDatabase();
    updated = await Product.findOneAndUpdate(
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
  } catch {
    return {
      success: false,
      message: "Unable to update the product right now. Please try again.",
      values,
    };
  }

  if (!updated) {
    return {
      success: false,
      message: "Product not found.",
      values,
    };
  }

  revalidateTag("products", "max");
  revalidateTag(`product-${id}`, "max");
  revalidatePath("/products");
  revalidatePath(`/products/${id}`);
  revalidatePath("/admin");

  redirect("/admin");
}

export async function deleteProductAction(
  id: string,
  _prevState: DeleteActionState
): Promise<DeleteActionState> {
  void _prevState;

  const access = await checkAdminAccess();
  if (!access.authorized) {
    return {
      error: access.error,
    };
  }

  let deleted = null;
  try {
    await connectToDatabase();
    deleted = await Product.findOneAndDelete(buildProductIdQuery(id));
  } catch {
    return {
      error: "Unable to delete the product right now. Please try again.",
    };
  }

  if (!deleted) {
    return {
      error: "Product no longer exists.",
    };
  }

  revalidateTag("products", "max");
  revalidateTag(`product-${id}`, "max");
  revalidatePath("/products");
  revalidatePath(`/products/${id}`);
  revalidatePath("/admin");

  redirect("/admin");
}

const orderStatusSchema = z.enum([
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
]);

export async function updateOrderStatusAction(formData: FormData) {
  const access = await checkAdminAccess();
  if (!access.authorized) {
    return;
  }

  const orderId = String(formData.get("orderId") ?? "");
  const status = formData.get("status");
  const parsed = orderStatusSchema.safeParse(status);

  if (!orderId || !parsed.success) {
    return;
  }

  await connectToDatabase();
  await Order.findByIdAndUpdate(orderId, { status: parsed.data });

  revalidatePath("/admin/orders");
  revalidatePath("/dashboard/orders");
}
