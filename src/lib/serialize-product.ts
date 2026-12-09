import mongoose from "mongoose";
import type { Product as ProductType } from "@/types/product";

export function buildProductIdQuery(id: string) {
  if (mongoose.Types.ObjectId.isValid(id)) {
    return { $or: [{ _id: id }, { _id: new mongoose.Types.ObjectId(id) }] };
  }
  return { _id: id };
}

function pickImageByType(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes("accessory") || lower.includes("charger") || lower.includes("case")) {
    return "/images/product-headphones.svg";
  }
  if (lower.includes("service") || lower.includes("warranty") || lower.includes("tv")) {
    return "/images/product-watch.svg";
  }
  return "/images/product-phone.svg";
}

export function serializeMongoProduct(doc: Record<string, unknown>): ProductType {
  const id = String(doc._id);
  const rawType = doc.type;
  const typeList = Array.isArray(rawType)
    ? rawType.map(String)
    : typeof rawType === "string"
      ? [rawType]
      : [];

  const category =
    typeof doc.category === "string" && doc.category
      ? doc.category
      : typeList[0] ?? "general";
  const subCategory = typeList[1] ?? "general";

  const price =
    typeof doc.price === "number"
      ? doc.price
      : typeof doc.monthly_price === "number"
        ? doc.monthly_price
        : 0;

  const stock =
    typeof doc.stock === "number"
      ? doc.stock
      : doc.available === false
        ? 0
        : 10;

  const brand =
    typeof doc.brand === "string" && doc.brand ? doc.brand : "ACME";

  const rating = typeof doc.rating === "number" ? doc.rating : 4.5;
  const numReviews = typeof doc.numReviews === "number" ? doc.numReviews : 0;
  const isActive = doc.isActive !== false;

  const descriptionParts: string[] = [];
  if (typeof doc.description === "string" && doc.description) {
    descriptionParts.push(doc.description);
  } else {
    if (typeof doc.monthly_price === "number") {
      descriptionParts.push(`Monthly plan: $${doc.monthly_price}/mo.`);
    }
    if (typeof doc.warranty_years === "number") {
      descriptionParts.push(`Warranty: ${doc.warranty_years} year(s).`);
    }
    if (typeof doc.term_years === "number") {
      descriptionParts.push(`Term: ${doc.term_years} year(s).`);
    }
    if (typeof doc.color === "string") {
      descriptionParts.push(`Color: ${doc.color}.`);
    }
    if (descriptionParts.length === 0) {
      descriptionParts.push(`${brand} ${category} product.`);
    }
  }

  const imageUrl =
    typeof doc.imageUrl === "string" && doc.imageUrl
      ? doc.imageUrl
      : pickImageByType(category);

  return {
    id,
    name: String(doc.name ?? "Unnamed Product"),
    description: descriptionParts.join(" "),
    price,
    brand,
    category,
    subCategory,
    rating,
    numReviews,
    isActive,
    images: [imageUrl],
    stock,
    variants: [
      {
        id: `v-${id}-1`,
        name: typeof doc.color === "string" ? doc.color : "Standard",
        color: typeof doc.color === "string" ? doc.color : "Default",
        price,
        stock,
      },
    ],
  };
}
