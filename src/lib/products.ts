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
    next: { revalidate: 60, tags: ["products"] },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch products (status ${response.status})`);
  }

  return response.json();
}

export async function fetchProductById(id: string): Promise<Product | null> {
  const response = await fetch(`${API_URL}/products/${id}`, {
    next: { revalidate: 60, tags: ["products", `product-${id}`] },
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch product (status ${response.status})`);
  }

  return response.json();
}

export type ProductMutationInput = {
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  imageUrl: string;
};

export async function createProductInApi(
  input: ProductMutationInput
): Promise<Product> {
  const response = await fetch(`${API_URL}/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(`Failed to create product (status ${response.status})`);
  }

  return response.json();
}

export async function updateProductInApi(
  id: string,
  input: ProductMutationInput
): Promise<Product | null> {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Failed to update product (status ${response.status})`);
  }

  return response.json();
}

export async function deleteProductInApi(id: string): Promise<boolean> {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: "DELETE",
  });

  if (response.status === 404) {
    return false;
  }

  if (!response.ok) {
    throw new Error(`Failed to delete product (status ${response.status})`);
  }

  return true;
}

export function getRenderedTimestamp(): string {
  return new Date().toLocaleString();
}
