import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import EditProductForm from "@/components/admin/EditProductForm";
import { checkAdminAccess } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import {
  buildProductIdQuery,
  serializeMongoProduct,
} from "@/lib/serialize-product";
import Product from "@/models/Product";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditProductPage({ params }: Props) {
  const access = await checkAdminAccess();

  if (!access.authorized && access.status === 401) {
    redirect("/login");
  }

  if (!access.authorized) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-6 py-12">
        <div
          role="alert"
          className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-red-200"
        >
          <h1 className="text-2xl font-bold text-red-700">Access Denied</h1>
          <p className="mt-2 text-sm text-slate-600">{access.error}</p>
        </div>
      </div>
    );
  }

  const { id } = await params;
  await connectToDatabase();
  const doc = await Product.findOne(buildProductIdQuery(id)).lean();

  if (!doc) {
    notFound();
  }

  const product = serializeMongoProduct(doc as Record<string, unknown>);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-12">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Edit Product #{product.id}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Update product details in MongoDB.
          </p>
        </div>
        <Link
          href="/admin"
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Back to Admin
        </Link>
      </div>

      <EditProductForm product={product} />
    </div>
  );
}
