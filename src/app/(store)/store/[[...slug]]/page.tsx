import Navbar from "@/components/Navbar";

type Props = {
  params: Promise<{ slug?: string[] }>;
};

export default async function StoreOptionalCatchAllPage({ params }: Props) {
  const { slug } = await params;
  const hasSegments = Boolean(slug && slug.length > 0);

  return (
    <div className="flex flex-1 flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-12">
        <div className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm font-medium text-slate-500">
            Optional Catch-All Route (/store/[[...slug]])
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            {hasSegments ? `Store: ${slug!.join(" / ")}` : "Store Home"}
          </h1>
          <p className="mt-3 text-slate-600">
            Additional path segments provided:{" "}
            <span className="font-mono font-semibold">
              {hasSegments ? "Yes" : "No"}
            </span>
          </p>
          {hasSegments && (
            <ul className="mt-3 list-disc space-y-1 pl-5 font-mono text-sm text-slate-600">
              {slug!.map((segment, index) => (
                <li key={`${segment}-${index}`}>{segment}</li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
