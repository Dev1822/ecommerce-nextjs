import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function Home() {
  const storeName = process.env.NEXT_PUBLIC_STORE_NAME ?? "NovaMart";

  return (
    <div className="flex flex-1 flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-16 px-6 py-16 sm:px-10">
        {/* Hero Section */}
        <section className="flex flex-col items-start gap-6 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200 sm:p-12">
          <div className="flex items-center gap-4">
            <Image
              src="/images/logo.svg"
              alt={`${storeName} logo`}
              width={48}
              height={48}
              priority
            />
            <span className="text-2xl font-bold tracking-tight text-slate-900">
              {storeName}
            </span>
          </div>

          <div className="max-w-2xl space-y-4">
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Everyday essentials, thoughtfully curated.
            </h1>
            <p className="text-lg leading-relaxed text-slate-600">
              Welcome to {storeName} — a modern e-commerce storefront built for
              quality goods, clean design, and effortless shopping.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 text-sm">
            <Link
              href="/store"
              className="rounded-lg bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-700"
            >
              Visit Store
            </Link>
            <Link
              href="/shop/electronics/mobile/android"
              className="rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-700 hover:bg-slate-100"
            >
              Browse Shop Categories
            </Link>
            <Link
              href="/terms"
              className="rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-700 hover:bg-slate-100"
            >
              Terms
            </Link>
            <Link
              href="/dashboard"
              className="rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-700 hover:bg-slate-100"
            >
              Dashboard
            </Link>
          </div>
        </section>

        {/* Featured Products Preview Section */}
        <section className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
              Featured Products
            </h2>
            <p className="text-sm text-slate-600">
              A preview of upcoming collections arriving in our catalog.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <div className="mb-4 h-32 rounded-lg bg-slate-100" />
              <h3 className="font-semibold text-slate-900">Minimalist Pack</h3>
              <p className="mt-1 text-sm text-slate-500">
                Clean everyday carry built for daily commutes.
              </p>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <div className="mb-4 h-32 rounded-lg bg-slate-100" />
              <h3 className="font-semibold text-slate-900">Ceramic Mug</h3>
              <p className="mt-1 text-sm text-slate-500">
                Hand-finished stoneware for your morning brew.
              </p>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <div className="mb-4 h-32 rounded-lg bg-slate-100" />
              <h3 className="font-semibold text-slate-900">Desk Organizer</h3>
              <p className="mt-1 text-sm text-slate-500">
                Keep your workspace tidy with modular trays.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
