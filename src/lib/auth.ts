import { auth } from "@/auth";
import type { UserRole } from "@/models/User";

export type SessionUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  role: UserRole;
};

export type AccessCheckResult =
  | { authorized: true; user: SessionUser }
  | { authorized: false; status: 401 | 403; error: string };

export async function getAuthenticatedUser(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  return session.user;
}

export async function checkAdminAccess(): Promise<AccessCheckResult> {
  const user = await getAuthenticatedUser();

  if (!user) {
    return {
      authorized: false,
      status: 401,
      error: "Unauthorized: Authentication is required.",
    };
  }

  if (user.role !== "ADMIN") {
    return {
      authorized: false,
      status: 403,
      error: "Forbidden: Admin role is required.",
    };
  }

  return { authorized: true, user };
}

export async function isAdminAuthorized(): Promise<boolean> {
  const result = await checkAdminAccess();
  return result.authorized;
}
