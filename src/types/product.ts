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
  rating: number;
  images: string[];
  stock: number;
  variants: ProductVariant[];
}
