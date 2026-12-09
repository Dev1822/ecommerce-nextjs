"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { signIn, signOut } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";

export type AuthActionState = {
  error?: string;
};

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
  role: z.enum(["USER", "ADMIN"]).default("USER"),
});

export async function loginWithCredentialsAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        return { error: "Invalid email or password." };
      }
      return { error: "Unable to sign in right now." };
    }
    throw error;
  }

  return {};
}

export async function loginWithGoogleAction() {
  await signIn("google", { redirectTo: "/dashboard" });
}

export async function registerWithGoogleAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const role = formData.get("role") === "ADMIN" ? "ADMIN" : "USER";

  if (role === "ADMIN") {
    const adminCode = String(formData.get("adminCode") ?? "").trim();
    const expectedCode = process.env.ADMIN_REGISTER_PASSWORD;
    if (!expectedCode || adminCode !== expectedCode) {
      return {
        error: "Invalid admin passcode. Admin sign-up denied.",
      };
    }

    const cookieStore = await cookies();
    cookieStore.set("pending_admin_role", "1", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 300,
    });
  }

  await signIn("google", { redirectTo: "/dashboard" });
  return {};
}

export async function registerUserAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role") ?? "USER",
  });

  if (!parsed.success) {
    const firstError =
      parsed.error.issues[0]?.message ?? "Invalid registration details.";
    return { error: firstError };
  }

  if (parsed.data.role === "ADMIN") {
    const adminCode = String(formData.get("adminCode") ?? "").trim();
    const expectedCode = process.env.ADMIN_REGISTER_PASSWORD;
    if (!expectedCode || adminCode !== expectedCode) {
      return {
        error: "Invalid admin passcode. You are not authorized to register as Admin.",
      };
    }
  }

  const email = parsed.data.email.toLowerCase();

  try {
    await connectToDatabase();
    const existing = await User.findOne({ email }).lean();

    if (existing) {
      return { error: "An account with this email already exists." };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 10);

    await User.create({
      name: parsed.data.name,
      email,
      password: hashedPassword,
      role: parsed.data.role,
    });
  } catch (error) {
    console.error("registerUserAction error:", error);
    return { error: "Unable to create account right now." };
  }

  redirect("/login?registered=1");
}

export async function signOutAction() {
  await signOut({ redirectTo: "/login" });
}
