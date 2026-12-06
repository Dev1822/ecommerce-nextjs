import Image from "next/image";
import AddToCartButton from "@/components/AddToCartButton";
import BackButton from "@/components/BackButton";
import InteractivePanel from "@/components/InteractivePanel";
import QuantitySelector from "@/components/QuantitySelector";
import VariantSelector from "@/components/VariantSelector";
import { getProductById } from "@/lib/products";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ProductDetailsPage({ params }: Props) {
  const { id } = await params;
  const product = getProductById(id);

  if (!product) {
    return (
      <div className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-2xl font-bold tracking-tight">
          Product Not Found
        </h1>
        <p className="mt-2 text-slate-600">
          No product matched ID{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-sm">
            {id}
          </code>
          .
        </p>
        <div className="mt-6">
          <BackButton />
        </div>
      </div>
    );
  }

  return (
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
              {product.brand} &middot; {product.category}
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              {product.name}
            </h1>
            <p className="text-sm text-slate-500">
              Product ID: {product.id} &middot; Rating: ★ {product.rating}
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
              <dd>{product.category}</dd>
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
  );
}
