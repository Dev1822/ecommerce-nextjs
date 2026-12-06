import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function ElectronicsCategoryPage() {
  return (
    <div className="flex flex-1 flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-12">
        <div className="space-y-2">
          <p className="text-sm text-slate-500">
            <Link href="/categories" className="hover:underline">
              Categories
            </Link>{" "}
            / Electronics
          </p>
          <h1 className="text-3xl font-bold tracking-tight">Electronics</h1>
          <p className="text-slate-600">
            Nested category route at{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-sm">
              /categories/electronics
            </code>
            .
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/categories/electronics/mobile"
            className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:ring-slate-400"
          >
            <h2 className="font-semibold text-slate-900">Mobile</h2>
            <p className="mt-1 text-sm text-slate-500">
              Navigate to /categories/electronics/mobile
            </p>
          </Link>
        </div>
      </main>
    </div>
  );
}
