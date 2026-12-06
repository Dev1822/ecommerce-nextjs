import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function MobileCategoryPage() {
  return (
    <div className="flex flex-1 flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-12">
        <div className="space-y-2">
          <p className="text-sm text-slate-500">
            <Link href="/categories" className="hover:underline">
              Categories
            </Link>{" "}
            /{" "}
            <Link href="/categories/electronics" className="hover:underline">
              Electronics
            </Link>{" "}
            / Mobile
          </p>
          <h1 className="text-3xl font-bold tracking-tight">Mobile</h1>
          <p className="text-slate-600">
            Deeply nested category route at{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-sm">
              /categories/electronics/mobile
            </code>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
