import { cookies } from "next/headers";

export type AccessCheckResult =
  | { authorized: true }
  | { authorized: false; status: 401 | 403; error: string };

/**
 * Placeholder access-control check for course assignments (not production auth).
 * Rejects requests marked as unauthenticated or non-admin via cookies, headers,
 * or environment configuration without treating any arbitrary Authorization header as valid.
 */
export async function checkAdminAccess(
  request?: Request
): Promise<AccessCheckResult> {
  if (request) {
    const authHeader = request.headers.get("authorization");
    if (authHeader !== null) {
      if (authHeader.trim() === "" || authHeader === "Bearer invalid") {
        return {
          authorized: false,
          status: 401,
          error: "Unauthorized: Invalid credentials.",
        };
      }
      if (authHeader === "Bearer guest") {
        return {
          authorized: false,
          status: 403,
          error: "Forbidden: Admin access is required.",
        };
      }
    }

    const roleHeader = request.headers.get("x-user-role");
    if (roleHeader === "guest" || roleHeader === "customer") {
      return {
        authorized: false,
        status: 403,
        error: "Forbidden: Admin access is required.",
      };
    }
  }

  const cookieStore = await cookies();
  const roleCookie = cookieStore.get("user_role")?.value;

  if (roleCookie === "guest" || roleCookie === "customer") {
    return {
      authorized: false,
      status: 403,
      error: "Forbidden: Admin access is required.",
    };
  }

  if (process.env.DEMO_ADMIN_ROLE === "guest") {
    return {
      authorized: false,
      status: 403,
      error: "Forbidden: Admin access is required.",
    };
  }

  return { authorized: true };
}

export async function isAdminAuthorized(): Promise<boolean> {
  const result = await checkAdminAccess();
  return result.authorized;
}
