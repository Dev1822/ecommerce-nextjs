import fs from "node:fs";
import path from "node:path";
import type {
  ProductFormValues,
  ProductPatchValues,
} from "@/lib/validations/product.schema";
import type { Product, ProductsResponse } from "@/types/product";

const PRODUCTS_FILE = path.join(process.cwd(), "server", "product.json");

function readProductsStore(): Product[] {
  const raw = fs.readFileSync(PRODUCTS_FILE, "utf-8");
  return JSON.parse(raw) as Product[];
}

function writeProductsStore(products: Product[]): void {
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products));
}

export async function listProducts(
  params: {
    category?: string;
    subCategory?: string;
    search?: string;
    sort?: string;
    page?: string | number;
    limit?: string | number;
  } = {}
): Promise<ProductsResponse> {
  const products = readProductsStore();

  const pageNum = Math.max(
    1,
    Number.parseInt(String(params.page ?? "1"), 10) || 1
  );
  const limitNum = Math.max(
    1,
    Math.min(100, Number.parseInt(String(params.limit ?? "24"), 10) || 24)
  );

  let filtered = products;

  if (params.category) {
    const cat = params.category.toLowerCase();
    filtered = filtered.filter((p) => p.category.toLowerCase() === cat);
  }

  if (params.subCategory) {
    const sub = params.subCategory.toLowerCase();
    filtered = filtered.filter((p) => p.subCategory.toLowerCase() === sub);
  }

  if (params.search) {
    const q = params.search.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q)
    );
  }

  if (params.sort === "price") {
    filtered = [...filtered].sort((a, b) => a.price - b.price);
  }

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / limitNum));
  const currentPage = Math.min(pageNum, totalPages);
  const start = (currentPage - 1) * limitNum;
  const items = filtered.slice(start, start + limitNum);

  return {
    products: items,
    pagination: {
      page: currentPage,
      limit: limitNum,
      totalItems,
      totalPages,
      hasNextPage: currentPage < totalPages,
      hasPrevPage: currentPage > 1,
    },
  };
}

export async function findProductById(id: string): Promise<Product | null> {
  const products = readProductsStore();
  return products.find((p) => p.id === id) ?? null;
}

export async function createProductService(
  input: ProductFormValues
): Promise<Product> {
  const products = readProductsStore();
  const maxId = products.reduce(
    (max, item) => Math.max(max, Number.parseInt(item.id, 10) || 0),
    0
  );
  const id = String(maxId + 1);

  const newProduct: Product = {
    id,
    name: input.name,
    description: input.description,
    price: input.price,
    brand: "NovaMart",
    category: input.category,
    subCategory: "general",
    rating: 4.5,
    images: [input.imageUrl],
    stock: input.stock,
    variants: [
      {
        id: `v-${id}-1`,
        name: "Standard",
        color: "Default",
        price: input.price,
        stock: input.stock,
      },
    ],
  };

  products.unshift(newProduct);
  writeProductsStore(products);
  return newProduct;
}

export async function replaceProductService(
  id: string,
  input: ProductFormValues
): Promise<Product | null> {
  const products = readProductsStore();
  const index = products.findIndex((p) => p.id === id);

  if (index === -1) {
    return null;
  }

  const existing = products[index];
  const updated: Product = {
    ...existing,
    name: input.name,
    description: input.description,
    price: input.price,
    category: input.category,
    stock: input.stock,
    images: [input.imageUrl],
  };

  products[index] = updated;
  writeProductsStore(products);
  return updated;
}

export async function patchProductService(
  id: string,
  input: ProductPatchValues
): Promise<Product | null> {
  const products = readProductsStore();
  const index = products.findIndex((p) => p.id === id);

  if (index === -1) {
    return null;
  }

  const existing = products[index];
  const updated: Product = {
    ...existing,
    ...(input.name !== undefined ? { name: input.name } : {}),
    ...(input.description !== undefined
      ? { description: input.description }
      : {}),
    ...(input.price !== undefined ? { price: input.price } : {}),
    ...(input.category !== undefined ? { category: input.category } : {}),
    ...(input.stock !== undefined ? { stock: input.stock } : {}),
    ...(input.imageUrl !== undefined ? { images: [input.imageUrl] } : {}),
  };

  products[index] = updated;
  writeProductsStore(products);
  return updated;
}

export async function deleteProductService(id: string): Promise<boolean> {
  const products = readProductsStore();
  const index = products.findIndex((p) => p.id === id);

  if (index === -1) {
    return false;
  }

  products.splice(index, 1);
  writeProductsStore(products);
  return true;
}
