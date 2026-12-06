import BackButton from "@/components/BackButton";
import Navbar from "@/components/Navbar";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ProductDetailsPage({ params }: Props) {
  const { id } = await params;

  return (
    <div className="flex flex-1 flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-12">
        <div className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm font-medium text-slate-500">Product Details</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Product ID: {id}
          </h1>
          <p className="mt-3 text-slate-600">
            This page is rendered from the dynamic route{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-sm">
              /products/[id]
            </code>
            .
          </p>
          <div className="mt-6">
            <BackButton />
          </div>
        </div>
      </main>
    </div>
  );
}
