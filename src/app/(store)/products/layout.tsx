import { Suspense } from "react";
import ProductSidebar from "@/components/ProductSidebar";

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-10 md:flex-row md:items-start">
      <Suspense
        fallback={
          <aside className="h-80 w-full shrink-0 animate-pulse rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 md:w-64" />
        }
      >
        <ProductSidebar />
      </Suspense>
      <section className="min-w-0 flex-1">{children}</section>
    </div>
  );
}
