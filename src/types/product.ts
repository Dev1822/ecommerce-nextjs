export interface ProductVariant {
  id: string;
  name: string;
  color: string;
  price: number;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  brand: string;
  category: string;
  subCategory: string;
  rating: number;
  numReviews?: number;
  isActive?: boolean;
  images: string[];
  stock: number;
  variants: ProductVariant[];
}

export interface PaginationInfo {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ProductsResponse {
  products: Product[];
  pagination: PaginationInfo;
}
