export default function AboutPage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-12">
      <div className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          About NovaMart
        </h1>
        <p className="mt-3 leading-relaxed text-slate-600">
          NovaMart is a modern full-stack e-commerce storefront built with Next.js
          App Router, TypeScript, Tailwind CSS, MongoDB, Mongoose, Auth.js, and
          Zustand.
        </p>
      </div>
    </div>
  );
}
