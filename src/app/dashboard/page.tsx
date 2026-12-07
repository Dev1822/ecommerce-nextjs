import { redirect } from "next/navigation";
import { auth } from "@/auth";

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">
        Dashboard
      </h1>
      <p className="mt-2 text-slate-600">
        Welcome back, {session.user.name ?? session.user.email}.
      </p>

      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg bg-slate-50 p-4">
          <dt className="text-xs font-medium uppercase text-slate-500">Name</dt>
          <dd className="mt-1 text-sm font-medium text-slate-900">
            {session.user.name ?? "N/A"}
          </dd>
        </div>
        <div className="rounded-lg bg-slate-50 p-4">
          <dt className="text-xs font-medium uppercase text-slate-500">
            Email
          </dt>
          <dd className="mt-1 text-sm font-medium text-slate-900">
            {session.user.email ?? "N/A"}
          </dd>
        </div>
        <div className="rounded-lg bg-slate-50 p-4">
          <dt className="text-xs font-medium uppercase text-slate-500">Role</dt>
          <dd className="mt-1 font-mono text-sm font-semibold text-slate-900">
            {session.user.role}
          </dd>
        </div>
        <div className="rounded-lg bg-slate-50 p-4">
          <dt className="text-xs font-medium uppercase text-slate-500">
            User ID
          </dt>
          <dd className="mt-1 font-mono text-xs text-slate-700">
            {session.user.id}
          </dd>
        </div>
      </dl>
    </div>
  );
}
