import { cookies, headers } from "next/headers";
import { getRenderedTimestamp } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const cookieStore = await cookies();
  const headerList = await headers();

  const userAgent = headerList.get("user-agent") ?? "Unknown";
  const cookieCount = cookieStore.getAll().length;
  const renderedAt = getRenderedTimestamp();

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-12">
      <div className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Dynamic Rendering (Request-Time)
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          Account
        </h1>
        <p className="mt-2 text-slate-600">
          This page is dynamically rendered on every request using{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-sm">
            cookies()
          </code>{" "}
          and{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-sm">
            headers()
          </code>
          .
        </p>

        <dl className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-slate-50 p-4">
            <dt className="text-xs font-medium uppercase text-slate-500">
              Rendered At
            </dt>
            <dd className="mt-1 font-mono text-sm text-slate-900">
              {renderedAt}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <dt className="text-xs font-medium uppercase text-slate-500">
              Request Cookies
            </dt>
            <dd className="mt-1 font-mono text-sm text-slate-900">
              {cookieCount}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <dt className="text-xs font-medium uppercase text-slate-500">
              User-Agent
            </dt>
            <dd className="mt-1 truncate font-mono text-xs text-slate-900">
              {userAgent}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
