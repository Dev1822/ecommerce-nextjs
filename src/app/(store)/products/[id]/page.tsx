import Image from "next/image";
import { notFound } from "next/navigation";
import AddToCartButton from "@/components/AddToCartButton";
import BackButton from "@/components/BackButton";
import InteractivePanel from "@/components/InteractivePanel";
import QuantitySelector from "@/components/QuantitySelector";
import VariantSelector from "@/components/VariantSelector";
import WishlistButton from "@/components/WishlistButton";
import { connectToDatabase } from "@/lib/mongodb";
import { getRenderedTimestamp } from "@/lib/products";
import {
  buildProductIdQuery,
  serializeMongoProduct,
} from "@/lib/serialize-product";
import Product from "@/models/Product";

export const revalidate = 60;

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ProductDetailsPage({ params }: Props) {
  const { id } = await params;

  await connectToDatabase();
  const doc = await Product.findOne(buildProductIdQuery(id)).lean();

  if (!doc) {
    notFound();
  }

  const product = serializeMongoProduct(doc as Record<string, unknown>);
  const renderedAt = getRenderedTimestamp();

  return (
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
              {product.brand} &middot; {product.category} / {product.subCategory}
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

          <p className="text-2xl font-bold text-slate-900">${product.price}</p>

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

          <div className="flex flex-wrap items-center gap-3">
            <AddToCartButton
              productId={product.id}
              productName={product.name}
              price={product.price}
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
  );
}
