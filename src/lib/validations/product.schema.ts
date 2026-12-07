import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name must be at least 2 characters."),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters."),
  price: z
    .number({ error: "Price must be a valid number." })
    .finite("Price must be a valid number.")
    .positive("Price must be greater than zero."),
  category: z.string().trim().min(1, "Category is required."),
  stock: z
    .number({ error: "Stock quantity must be a valid number." })
    .finite("Stock quantity must be a valid number.")
    .int("Stock quantity must be a whole number.")
    .min(0, "Stock quantity cannot be negative."),
  imageUrl: z
    .string()
    .trim()
    .min(1, "Image URL is required.")
    .refine(
      (val) =>
        val.startsWith("/") ||
        val.startsWith("http://") ||
        val.startsWith("https://"),
      "Image URL must start with /, http://, or https://."
    ),
});

export const productPatchSchema = productSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  "At least one field must be provided for update."
);

export type ProductFormValues = z.infer<typeof productSchema>;
export type ProductPatchValues = z.infer<typeof productPatchSchema>;
