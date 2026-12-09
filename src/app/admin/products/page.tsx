import Image from "next/image";
import Link from "next/link";
import DeleteProductForm from "@/components/admin/DeleteProductForm";
import { getCatalogProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ search?: string; category?: string }>;
};

export default async function AdminProductsPage({ searchParams }: Props) {
  const { search = "", category = "all" } = await searchParams;
  const allProducts = await getCatalogProducts(
    category !== "all" ? category : undefined,
    { includeInactive: true }
  );

  const q = search.trim().toLowerCase();
  const products = q
    ? allProducts.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      )
    : allProducts;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Admin — Products
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Showing {products.length} products.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          + Add Product
        </Link>
      </div>

      <form className="flex flex-wrap gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <input
          type="text"
          name="search"
          defaultValue={search}
          placeholder="Search products..."
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="text"
          name="category"
          defaultValue={category === "all" ? "" : category}
          placeholder="Category (optional)"
          className="w-48 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          Filter
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      width={36}
                      height={36}
                      className="h-9 w-9 rounded bg-slate-100 object-cover"
                    />
                    <Link
                      href={`/products/${product.id}`}
                      className="font-medium text-slate-900 hover:underline"
                    >
                      {product.name}
                    </Link>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">{product.category}</td>
                <td className="px-4 py-3 font-medium text-slate-900">
                  ${product.price}
                </td>
                <td className="px-4 py-3 text-slate-600">{product.stock}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      product.isActive !== false
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {product.isActive !== false ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      Edit
                    </Link>
                    <DeleteProductForm
                      productId={product.id}
                      productName={product.name}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
