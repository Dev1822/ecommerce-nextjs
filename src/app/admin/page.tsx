import Link from "next/link";
import { redirect } from "next/navigation";
import { checkAdminAccess } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeMongoProduct } from "@/lib/serialize-product";
import Product from "@/models/Product";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const access = await checkAdminAccess();

  if (!access.authorized && access.status === 401) {
    redirect("/login");
  }

  if (!access.authorized) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 px-6 py-12">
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

  await connectToDatabase();
  const docs = await Product.find().sort({ createdAt: -1 }).lean();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Admin — Product Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Showing {docs.length} products stored in MongoDB.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/orders"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
          >
            Manage Orders
          </Link>
          <Link
            href="/admin/products/new"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-700"
          >
            + Add Product
          </Link>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {docs.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-6 text-center text-slate-500"
                >
                  No products in MongoDB yet. Click &quot;+ Add Product&quot; to
                  create one.
                </td>
              </tr>
            ) : (
              docs.map((doc) => {
                const product = serializeMongoProduct(
                  doc as Record<string, unknown>
                );
                return (
                  <tr key={product.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      {product.id}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      <Link
                        href={`/products/${product.id}`}
                        className="hover:underline"
                      >
                        {product.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {product.category}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      ${product.price}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {product.stock}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
