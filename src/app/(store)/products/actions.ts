"use server";

import { revalidatePath } from "next/cache";
import { checkAdminAccess } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { productSchema } from "@/lib/validations/product.schema";
import Product from "@/models/Product";

export type CreateProductFieldValues = {
  name: string;
  description: string;
  price: string;
  category: string;
  stock: string;
  imageUrl: string;
};

export type CreateProductState = {
  success?: boolean;
  message?: string;
  errors?: Partial<Record<keyof CreateProductFieldValues, string>>;
  values?: CreateProductFieldValues;
};

export async function createProductAction(
  _prevState: CreateProductState,
  formData: FormData
): Promise<CreateProductState> {
  const values: CreateProductFieldValues = {
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
    price: String(formData.get("price") ?? ""),
    category: String(formData.get("category") ?? "general"),
    stock: String(formData.get("stock") ?? "0"),
    imageUrl: String(formData.get("imageUrl") ?? "/images/product-phone.svg"),
  };

  const access = await checkAdminAccess();
  if (!access.authorized) {
    return {
      success: false,
      message: access.error,
      values,
    };
  }

  const parsedPrice =
    values.price.trim() === "" ? Number.NaN : Number(values.price);
  const parsedStock =
    values.stock.trim() === "" ? Number.NaN : Number(values.stock);

  const result = productSchema.safeParse({
    name: values.name,
    description: values.description,
    price: parsedPrice,
    category: values.category,
    stock: parsedStock,
    imageUrl: values.imageUrl,
  });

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
      stock: result.data.stock,
      category: result.data.category,
      imageUrl: result.data.imageUrl,
    });
  } catch (error) {
    console.error("createProductAction error:", error);
    return {
      success: false,
      message: "Unable to save product to the database. Please try again.",
      values,
    };
  }

  revalidatePath("/products");
  revalidatePath("/admin");

  return {
    success: true,
    message: `Product "${result.data.name}" saved to MongoDB.`,
  };
}
