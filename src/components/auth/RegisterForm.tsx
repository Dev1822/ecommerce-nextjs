"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  type AuthActionState,
  registerUserAction,
  registerWithGoogleAction,
} from "@/app/login/actions";

const initialState: AuthActionState = {};

export default function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"USER" | "ADMIN">("USER");
  const [adminCode, setAdminCode] = useState("");

  const [state, formAction, pending] = useActionState(
    registerUserAction,
    initialState
  );
  const [googleState, googleFormAction, googlePending] = useActionState(
    registerWithGoogleAction,
    initialState
  );

  const errorMessage = state.error ?? googleState.error;

  return (
    <div className="space-y-6 rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Create Account
        </h1>
        <p className="text-sm text-slate-600">
          Register for a NovaMart account.
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-red-200"
        >
          {errorMessage}
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <div>
          <label
            htmlFor="register-name"
            className="block text-sm font-medium text-slate-700"
          >
            Name
          </label>
          <input
            id="register-name"
            name="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="block text-sm font-medium text-slate-700"
          >
            Email
          </label>
          <input
            id="register-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="register-password"
            className="block text-sm font-medium text-slate-700"
          >
            Password
          </label>
          <input
            id="register-password"
            name="password"
            type="password"
            minLength={6}
            required
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="register-role"
            className="block text-sm font-medium text-slate-700"
          >
            Account Role
          </label>
          <select
            id="register-role"
            name="role"
            value={role}
            onChange={(e) =>
              setRole(e.target.value === "ADMIN" ? "ADMIN" : "USER")
            }
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            <option value="USER">Customer (USER)</option>
            <option value="ADMIN">Administrator (ADMIN)</option>
          </select>
        </div>

        {role === "ADMIN" && (
          <div>
            <label
              htmlFor="register-admin-code"
              className="block text-sm font-medium text-slate-700"
            >
              Admin Passcode <span className="text-red-600">*</span>
            </label>
            <input
              id="register-admin-code"
              name="adminCode"
              type="password"
              required
              value={adminCode}
              onChange={(e) => setAdminCode(e.target.value)}
              placeholder="Enter admin passcode"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700 disabled:opacity-50"
        >
          {pending ? "Creating Account..." : "Register"}
        </button>
      </form>

      <div className="relative flex items-center justify-center">
        <span className="bg-white px-3 text-xs uppercase text-slate-400">
          or
        </span>
      </div>

      <form action={googleFormAction}>
        <input type="hidden" name="role" value={role} />
        <input type="hidden" name="adminCode" value={adminCode} />
        <button
          type="submit"
          disabled={googlePending}
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50"
        >
          {googlePending
            ? "Connecting to Google..."
            : role === "ADMIN"
              ? "Sign up with Google (Admin)"
              : "Sign up with Google"}
        </button>
      </form>

      <p className="text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-slate-900 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
