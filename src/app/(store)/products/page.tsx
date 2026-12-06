import Link from "next/link";
import Navbar from "@/components/Navbar";

type Props = {
  searchParams: Promise<{
    search?: string;
    page?: string;
    sort?: string;
  }>;
};

export default async function ProductsPage({ searchParams }: Props) {
  const { search, page, sort } = await searchParams;

  return (
    <div className="flex flex-1 flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-6 py-12">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Products</h1>
          <p className="text-slate-600">
            Browse our catalog or test search parameters and dynamic product
            routes.
          </p>
        </div>

        <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-lg font-semibold">Active Search Parameters</h2>
          <dl className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg bg-slate-50 p-3">
              <dt className="text-xs font-medium uppercase text-slate-500">
                search
              </dt>
              <dd className="mt-1 font-mono text-sm">{search ?? "none"}</dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <dt className="text-xs font-medium uppercase text-slate-500">
                page
              </dt>
              <dd className="mt-1 font-mono text-sm">{page ?? "1"}</dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <dt className="text-xs font-medium uppercase text-slate-500">
                sort
              </dt>
              <dd className="mt-1 font-mono text-sm">{sort ?? "default"}</dd>
            </div>
          </dl>

          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <Link
              href="/products?search=phone&page=2&sort=price"
              className="rounded-md bg-slate-100 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-200"
            >
              Try ?search=phone&amp;page=2&amp;sort=price
            </Link>
            <Link
              href="/products"
              className="rounded-md bg-slate-100 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-200"
            >
              Clear Parameters
            </Link>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Sample Product Pages</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {["1", "25", "100"].map((id) => (
              <Link
                key={id}
                href={`/products/${id}`}
                className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:ring-slate-400"
              >
                <p className="font-semibold text-slate-900">Product #{id}</p>
                <p className="mt-1 text-sm text-slate-500">
                  View /products/{id}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
