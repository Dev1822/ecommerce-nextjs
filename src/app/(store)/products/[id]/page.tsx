import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCartButton from "@/components/AddToCartButton";
import BackButton from "@/components/BackButton";
import InteractivePanel from "@/components/InteractivePanel";
import QuantitySelector from "@/components/QuantitySelector";
import VariantSelector from "@/components/VariantSelector";
import {
  fetchProductById,
  fetchProducts,
  getRenderedTimestamp,
} from "@/lib/products";

export const revalidate = 60;

export async function generateStaticParams() {
  return [{ id: "1" }, { id: "25" }, { id: "100" }];
}

type Props = {
  params: Promise<{ id: string }>;
};

async function RelatedProducts({
  category,
  currentId,
}: {
  category: string;
  currentId: string;
}) {
  const { products } = await fetchProducts({ category, page: "1" });
  const related = products.filter((p) => p.id !== currentId).slice(0, 3);

  return (
    <section className="space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <h2 className="text-lg font-semibold text-slate-900">
        Related in {category}
      </h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {related.map((item) => (
          <Link
            key={item.id}
            href={`/products/${item.id}`}
            className="rounded-lg border border-slate-200 p-4 transition hover:border-slate-400"
          >
            <p className="font-medium text-slate-900">{item.name}</p>
            <p className="mt-1 text-sm text-slate-500">
              {item.brand} &middot; ${item.price}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default async function ProductDetailsPage({ params }: Props) {
  const { id } = await params;
  const product = await fetchProductById(id);

  if (!product) {
    notFound();
  }

  const renderedAt = getRenderedTimestamp();

  return (
    <div className="flex flex-col gap-8">
      <div className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="space-y-4">
            {product.images.map((imageSrc, index) => (
              <Image
                key={`${product.id}-img-${index}`}
                src={imageSrc}
                alt={`${product.name} image ${index + 1}`}
                width={480}
                height={360}
                className="w-full rounded-xl bg-slate-100 object-cover"
                priority={index === 0}
              />
            ))}
          </div>

          <div className="flex flex-col gap-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {product.brand} &middot; {product.category} /{" "}
                {product.subCategory}
              </p>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                {product.name}
              </h1>
              <p className="text-sm text-slate-500">
                Product ID: {product.id} &middot; Rating: ★ {product.rating}
              </p>
              <p className="font-mono text-xs text-slate-400">
                Rendered at: {renderedAt}
              </p>
            </div>

            <p className="text-2xl font-bold text-slate-900">
              ${product.price}
            </p>

            <p className="text-sm leading-relaxed text-slate-600">
              {product.description}
            </p>

            <p className="text-sm font-medium text-slate-700">
              Available Stock:{" "}
              <span className="font-mono font-semibold text-slate-900">
                {product.stock}
              </span>
            </p>

            <VariantSelector variants={product.variants} />

            <QuantitySelector maxStock={product.stock} />

            <AddToCartButton
              productId={product.id}
              productName={product.name}
              price={product.price}
            />

            <InteractivePanel title="Product Specifications">
              <dl className="grid grid-cols-2 gap-2 text-sm text-slate-600">
                <dt className="font-medium text-slate-800">Brand</dt>
                <dd>{product.brand}</dd>
                <dt className="font-medium text-slate-800">Category</dt>
                <dd>
                  {product.category} / {product.subCategory}
                </dd>
                <dt className="font-medium text-slate-800">Variants</dt>
                <dd>{product.variants.length}</dd>
                <dt className="font-medium text-slate-800">Stock</dt>
                <dd>{product.stock} units</dd>
              </dl>
            </InteractivePanel>

            <div>
              <BackButton />
            </div>
          </div>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl bg-white p-6 text-sm text-slate-500 shadow-sm ring-1 ring-slate-200">
            Loading related products...
          </div>
        }
      >
        <RelatedProducts
          category={product.category}
          currentId={product.id}
        />
      </Suspense>
    </div>
  );
}
