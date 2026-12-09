import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "@/components/AddToCartButton";
import WishlistButton from "@/components/WishlistButton";
import { getCatalogProducts } from "@/lib/catalog";

export const revalidate = 60;

type Props = {
  params: Promise<{ category: string }>;
};

export default async function CategoryProductsPage({ params }: Props) {
  const { category } = await params;
  const decodedCategory = decodeURIComponent(category);
  const products = await getCatalogProducts(decodedCategory);

  const label =
    decodedCategory.charAt(0).toUpperCase() + decodedCategory.slice(1);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
      <div className="space-y-2">
        <p className="text-sm text-slate-500">
          <Link href="/categories" className="hover:underline">
            Categories
          </Link>{" "}
          / {label}
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          {label}
        </h1>
        <p className="text-slate-600">
          {products.length === 0
            ? `No products found in ${label}.`
            : `Showing ${products.length} ${products.length === 1 ? "product" : "products"} in ${label}.`}
        </p>
      </div>

      {products.length === 0 ? (
        <div className="rounded-xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-600">
            This category does not have any products.
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <Link
              href="/categories"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              All Categories
            </Link>
            <Link
              href="/products"
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
            >
              Browse Products
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-3">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex flex-col rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:ring-slate-400"
            >
              <Link href={`/products/${product.id}`} className="block">
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  width={240}
                  height={180}
                  className="mb-4 h-36 w-full rounded-lg object-cover"
                />
                <span className="text-xs font-medium text-slate-500">
                  {product.brand} &middot; {product.category}
                </span>
                <h2 className="mt-1 font-semibold text-slate-900 hover:underline">
                  {product.name}
                </h2>
              </Link>
              <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                {product.description}
              </p>
              <div className="mt-auto flex items-center justify-between pt-4 text-sm">
                <span className="font-bold text-slate-900">
                  ${product.price}
                </span>
                <span className="text-slate-500">
                  ★ {product.rating} &middot; {product.stock} in stock
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <AddToCartButton
                  productId={product.id}
                  productName={product.name}
                  price={product.price}
                  image={product.images[0]}
                  variant={product.variants[0]?.name ?? "Standard"}
                  maxStock={product.stock}
                  compact
                />
                <WishlistButton productId={product.id} compact />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
