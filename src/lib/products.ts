import type { Product, ProductsResponse } from "@/types/product";

const API_URL = process.env.API_URL ?? "http://localhost:4000";

export async function fetchProducts(
  params: {
    category?: string;
    subCategory?: string;
    search?: string;
    sort?: string;
    page?: string;
    limit?: string;
  } = {}
): Promise<ProductsResponse> {
  const query = new URLSearchParams();

  if (params.category) query.set("category", params.category);
  if (params.subCategory) query.set("subCategory", params.subCategory);
  if (params.search) query.set("search", params.search);
  if (params.sort) query.set("sort", params.sort);
  if (params.page) query.set("page", params.page);
  if (params.limit) query.set("limit", params.limit);

  const queryString = query.toString();
  const url = `${API_URL}/products${queryString ? `?${queryString}` : ""}`;

  const response = await fetch(url, {
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch products (status ${response.status})`);
  }

  return response.json();
}

export async function fetchProductById(id: string): Promise<Product | null> {
  const response = await fetch(`${API_URL}/products/${id}`, {
    next: { revalidate: 60 },
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch product (status ${response.status})`);
  }

  return response.json();
}

export function getRenderedTimestamp(): string {
  return new Date().toLocaleString();
}
