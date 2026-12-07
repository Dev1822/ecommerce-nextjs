import { cookies } from "next/headers";

export async function isAdminAuthorized(): Promise<boolean> {
  const cookieStore = await cookies();
  const roleCookie = cookieStore.get("user_role")?.value;

  if (roleCookie === "guest" || roleCookie === "customer") {
    return false;
  }

  return process.env.DEMO_ADMIN_ROLE !== "guest";
}
