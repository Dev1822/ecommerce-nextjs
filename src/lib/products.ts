import type { Product } from "@/types/product";

export const products: Product[] = [
  {
    id: "1",
    name: "NovaPhone X1",
    description:
      "Flagship smartphone with an OLED display, all-day battery life, and pro-grade dual camera system.",
    price: 799,
    brand: "NovaTech",
    category: "Electronics / Mobile",
    rating: 4.8,
    images: ["/images/product-phone.svg"],
    stock: 24,
    variants: [
      {
        id: "v1-128-black",
        name: "128GB - Obsidian Black",
        color: "Black",
        price: 799,
        stock: 14,
      },
      {
        id: "v1-256-blue",
        name: "256GB - Sky Blue",
        color: "Blue",
        price: 899,
        stock: 10,
      },
    ],
  },
  {
    id: "25",
    name: "Apex Studio Headphones",
    description:
      "Wireless over-ear headphones featuring active noise cancellation and 40-hour battery life.",
    price: 249,
    brand: "Apex Gear",
    category: "Electronics / Audio",
    rating: 4.6,
    images: ["/images/product-headphones.svg"],
    stock: 18,
    variants: [
      {
        id: "v25-silver",
        name: "Matte Silver",
        color: "Silver",
        price: 249,
        stock: 11,
      },
      {
        id: "v25-slate",
        name: "Slate Gray",
        color: "Gray",
        price: 249,
        stock: 7,
      },
    ],
  },
  {
    id: "100",
    name: "ZenCraft Smart Watch",
    description:
      "Minimalist fitness and notification smartwatch with sapphire glass and water resistance.",
    price: 329,
    brand: "ZenCraft",
    category: "Electronics / Wearables",
    rating: 4.7,
    images: ["/images/product-watch.svg"],
    stock: 15,
    variants: [
      {
        id: "v100-40mm",
        name: "40mm - Sand Band",
        color: "Sand",
        price: 329,
        stock: 9,
      },
      {
        id: "v100-44mm",
        name: "44mm - Midnight Band",
        color: "Black",
        price: 359,
        stock: 6,
      },
    ],
  },
];

export function getProductById(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}
