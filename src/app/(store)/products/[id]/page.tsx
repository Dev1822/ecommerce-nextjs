import Image from "next/image";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import AddToCartButton from "@/components/AddToCartButton";
import BackButton from "@/components/BackButton";
import InteractivePanel from "@/components/InteractivePanel";
import QuantitySelector from "@/components/QuantitySelector";
import VariantSelector from "@/components/VariantSelector";
import { connectToDatabase } from "@/lib/mongodb";
import { getRenderedTimestamp } from "@/lib/products";
import Product from "@/models/Product";

export const revalidate = 60;

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ProductDetailsPage({ params }: Props) {
  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectToDatabase();
  const doc = await Product.findById(id).lean();

  if (!doc) {
    notFound();
  }

  const productId = String(doc._id);
  const stock = doc.stock ?? 0;
  const imageUrl = doc.imageUrl || "/images/product-phone.svg";
  const category = doc.category || "general";
  const variants = [
    {
      id: `v-${productId}-1`,
      name: "Standard",
      color: "Default",
      price: doc.price,
      stock,
    },
  ];
  const renderedAt = getRenderedTimestamp();

  return (
    <div className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-4">
          <Image
            src={imageUrl}
            alt={doc.name}
            width={480}
            height={360}
            className="w-full rounded-xl bg-slate-100 object-cover"
            priority
          />
        </div>

        <div className="flex flex-col gap-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              NovaMart &middot; {category}
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              {doc.name}
            </h1>
            <p className="text-sm text-slate-500">Product ID: {productId}</p>
            <p className="font-mono text-xs text-slate-400">
              Rendered at: {renderedAt}
            </p>
          </div>

          <p className="text-2xl font-bold text-slate-900">${doc.price}</p>

          <p className="text-sm leading-relaxed text-slate-600">
            {doc.description ?? "No description provided."}
          </p>

          <p className="text-sm font-medium text-slate-700">
            Available Stock:{" "}
            <span className="font-mono font-semibold text-slate-900">
              {stock}
            </span>
          </p>

          <VariantSelector variants={variants} />

          <QuantitySelector maxStock={stock} />

          <AddToCartButton
            productId={productId}
            productName={doc.name}
            price={doc.price}
          />

          <InteractivePanel title="Product Specifications">
            <dl className="grid grid-cols-2 gap-2 text-sm text-slate-600">
              <dt className="font-medium text-slate-800">Category</dt>
              <dd>{category}</dd>
              <dt className="font-medium text-slate-800">Stock</dt>
              <dd>{stock} units</dd>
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
