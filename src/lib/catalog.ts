import fs from "node:fs";
import path from "node:path";
import { connectToDatabase } from "@/lib/mongodb";
import {
  buildProductIdQuery,
  serializeMongoProduct,
} from "@/lib/serialize-product";
import Product from "@/models/Product";
import type { Product as ProductType } from "@/types/product";

function readProductsJsonFallback(): Record<string, unknown>[] {
  try {
    const filePath = path.join(process.cwd(), "products.json");
    const raw = fs.readFileSync(filePath, "utf-8").trim();
    const parsed: Record<string, unknown>[] = raw.startsWith("[")
      ? (JSON.parse(raw) as Record<string, unknown>[])
      : raw
          .split(/\r?\n/)
          .filter((line) => line.trim().length > 0)
          .map((line) => JSON.parse(line) as Record<string, unknown>);
    return parsed.map((doc) => {
      if (
        doc._id &&
        typeof doc._id === "object" &&
        "$oid" in (doc._id as Record<string, unknown>)
      ) {
        return {
          ...doc,
          _id: String((doc._id as { $oid: string }).$oid),
        };
      }
      return doc;
    });
  } catch {
    return [];
  }
}

export async function getCatalogProducts(
  category?: string,
  options: { includeInactive?: boolean } = {}
): Promise<ProductType[]> {
  let rawDocs: Record<string, unknown>[] = [];

  if (process.env.MONGODB_URI) {
    try {
      await connectToDatabase();
      const filter = options.includeInactive ? {} : { isActive: { $ne: false } };
      const docs = await Product.find(filter).sort({ createdAt: -1 }).lean();
      rawDocs = docs as Record<string, unknown>[];
    } catch {
      rawDocs = [];
    }
  }

  if (rawDocs.length === 0) {
    rawDocs = readProductsJsonFallback();
  }

  let products = rawDocs.map((doc) => serializeMongoProduct(doc));
  if (!options.includeInactive) {
    products = products.filter((p) => p.isActive !== false);
  }

  if (category && category !== "all") {
    const target = category.toLowerCase();
    return products.filter(
      (p) =>
        p.category.toLowerCase() === target ||
        p.subCategory.toLowerCase() === target
    );
  }

  return products;
}

export async function getCatalogProductById(
  id: string
): Promise<ProductType | null> {
  if (process.env.MONGODB_URI) {
    try {
      await connectToDatabase();
      const doc = await Product.findOne(buildProductIdQuery(id)).lean();
      if (doc) {
        return serializeMongoProduct(doc as Record<string, unknown>);
      }
    } catch {
      // Fallback to products.json below if MongoDB is unavailable
    }
  }

  const fallbackDocs = readProductsJsonFallback();
  const match = fallbackDocs.find((doc) => String(doc._id) === id);
  return match ? serializeMongoProduct(match) : null;
}

export type CategorySummary = {
  slug: string;
  label: string;
  count: number;
};

export async function getCatalogCategories(): Promise<CategorySummary[]> {
  const products = await getCatalogProducts();
  const counts = new Map<string, number>();

  for (const product of products) {
    const key = product.category.toLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return Array.from(counts.entries()).map(([slug, count]) => ({
    slug,
    label: slug.charAt(0).toUpperCase() + slug.slice(1),
    count,
  }));
}
