import Image from "next/image";
import Link from "next/link";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeMongoProduct } from "@/lib/serialize-product";
import Product from "@/models/Product";
import type { Product as ProductType } from "@/types/product";

export const revalidate = 60;

async function getFeaturedProducts(): Promise<ProductType[]> {
  try {
    await connectToDatabase();
    const docs = await Product.find().limit(3).lean();
    return docs.map((doc) =>
      serializeMongoProduct(doc as Record<string, unknown>)
    );
  } catch {
    return [];
  }
}

export default async function Home() {
  const storeName = process.env.NEXT_PUBLIC_STORE_NAME ?? "NovaMart";
  const featured = await getFeaturedProducts();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-16 px-6 py-16 sm:px-10">
      {/* Hero Section */}
      <section className="flex flex-col items-start gap-6 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200 sm:p-12">
        <div className="flex items-center gap-4">
          <Image
            src="/images/logo.svg"
            alt={`${storeName} logo`}
            width={48}
            height={48}
            priority
          />
          <span className="text-2xl font-bold tracking-tight text-slate-900">
            {storeName}
          </span>
        </div>

        <div className="max-w-2xl space-y-4">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Everyday essentials, thoughtfully curated.
          </h1>
          <p className="text-lg leading-relaxed text-slate-600">
            Welcome to {storeName} — a modern e-commerce storefront built for
            quality goods, clean design, and effortless shopping.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-sm">
          <Link
            href="/products"
            className="rounded-lg bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-700"
          >
            Browse Products
          </Link>
          <Link
            href="/categories"
            className="rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-700 hover:bg-slate-100"
          >
            Categories
          </Link>
          <Link
            href="/terms"
            className="rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-700 hover:bg-slate-100"
          >
            Terms
          </Link>
          <Link
            href="/dashboard"
            className="rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-700 hover:bg-slate-100"
          >
            Dashboard
          </Link>
        </div>
      </section>

      {/* Featured Products from MongoDB */}
      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            Featured Products
          </h2>
          <p className="text-sm text-slate-600">
            Live items from your MongoDB catalog.
          </p>
        </div>

        {featured.length === 0 ? (
          <div className="rounded-xl bg-white p-6 text-sm text-slate-600 shadow-sm ring-1 ring-slate-200">
            Visit{" "}
            <Link href="/products" className="font-medium underline">
              Products
            </Link>{" "}
            to view the MongoDB catalog.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-3">
            {featured.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.id}`}
                className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:ring-slate-400"
              >
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  width={240}
                  height={160}
                  className="mb-4 h-32 w-full rounded-lg object-cover"
                />
                <h3 className="font-semibold text-slate-900">{product.name}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  {product.brand} &middot; ${product.price}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
