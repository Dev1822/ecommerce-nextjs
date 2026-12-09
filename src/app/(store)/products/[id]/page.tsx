import { Suspense } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import AddToCartButton from "@/components/AddToCartButton";
import BackButton from "@/components/BackButton";
import InteractivePanel from "@/components/InteractivePanel";
import ProductReviews from "@/components/ProductReviews";
import QuantitySelector from "@/components/QuantitySelector";
import VariantSelector from "@/components/VariantSelector";
import WishlistButton from "@/components/WishlistButton";
import { getCatalogProductById } from "@/lib/catalog";
import { getRenderedTimestamp } from "@/lib/products";

export const revalidate = 60;

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ProductDetailsPage({ params }: Props) {
  const { id } = await params;
  const product = await getCatalogProductById(id);

  if (!product) {
    notFound();
  }

  const renderedAt = getRenderedTimestamp();

  return (
    <div className="flex flex-col gap-8">
      <div className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="space-y-4">
            <Image
              src={product.images[0]}
              alt={product.name}
              width={480}
              height={360}
              className="w-full rounded-xl bg-slate-100 object-cover"
              priority
            />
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
                {product.stock > 0 ? product.stock : "Out of stock"}
              </span>
            </p>

            <VariantSelector variants={product.variants} />

            <QuantitySelector maxStock={product.stock} />

            <div className="flex flex-wrap items-center gap-3">
              <AddToCartButton
                productId={product.id}
                productName={product.name}
                price={product.price}
                image={product.images[0]}
                variant={product.variants[0]?.name ?? "Standard"}
                maxStock={product.stock}
              />
              <WishlistButton productId={product.id} />
            </div>

            <InteractivePanel title="Product Specifications">
              <dl className="grid grid-cols-2 gap-2 text-sm text-slate-600">
                <dt className="font-medium text-slate-800">Brand</dt>
                <dd>{product.brand}</dd>
                <dt className="font-medium text-slate-800">Category</dt>
                <dd>
                  {product.category} / {product.subCategory}
                </dd>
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
            Loading reviews...
          </div>
        }
      >
        <ProductReviews
          productId={product.id}
          rating={product.rating}
          numReviews={product.numReviews ?? 0}
        />
      </Suspense>
    </div>
  );
}
