import Navbar from "@/components/Navbar";

type Props = {
  params: Promise<{ slug: string[] }>;
};

export default async function ShopCatchAllPage({ params }: Props) {
  const { slug } = await params;

  return (
    <div className="flex flex-1 flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-12">
        <div className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm font-medium text-slate-500">
            Catch-All Category Route (/shop/[...slug])
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            {slug.join(" / ")}
          </h1>
          <div className="mt-4">
            <p className="text-sm font-medium text-slate-700">
              Matched URL segments:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 font-mono text-sm text-slate-600">
              {slug.map((segment, index) => (
                <li key={`${segment}-${index}`}>{segment}</li>
              ))}
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}
