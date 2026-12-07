import {
  createProductService,
  deleteProductService,
  findProductById,
  listProducts,
  replaceProductService,
} from "@/lib/services/product.service";
import type { Product, ProductsResponse } from "@/types/product";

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
  return listProducts(params);
}

export async function fetchProductById(id: string): Promise<Product | null> {
  return findProductById(id);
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
  return createProductService(input);
}

export async function updateProductInApi(
  id: string,
  input: ProductMutationInput
): Promise<Product | null> {
  return replaceProductService(id, input);
}

export async function deleteProductInApi(id: string): Promise<boolean> {
  return deleteProductService(id);
}

export function getRenderedTimestamp(): string {
  return new Date().toLocaleString();
}
