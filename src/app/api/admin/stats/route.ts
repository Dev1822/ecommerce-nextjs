import { checkAdminAccess } from "@/lib/auth";
import { getAdminDashboardStats } from "@/lib/services/stats.service";

// GET /api/admin/stats
export async function GET() {
  try {
    const access = await checkAdminAccess();
    if (!access.authorized) {
      return Response.json({ error: access.error }, { status: access.status });
    }

    const stats = await getAdminDashboardStats();
    return Response.json(stats, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/stats error:", error);
    return Response.json(
      { error: "Failed to fetch admin statistics." },
      { status: 500 }
    );
  }
}
