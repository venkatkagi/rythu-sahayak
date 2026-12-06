import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import type { AdminStats, RecentActivityItem } from "@/lib/admin-candidates";
import { db } from "@/lib/db";

export async function GET() {
  const unauthorized = await requireAdminApiAuth();
  if (unauthorized) return unauthorized;

  try {
    const [statsResult, activityResult] = await Promise.all([
      db.query<{
        pending_candidates: number;
        approved_schemes: number;
        rejected_candidates: number;
      }>(
        `SELECT
           (SELECT COUNT(*)::int FROM scheme_updates WHERE update_type = 'ai_candidate' AND approval_status = 'pending') AS pending_candidates,
           (SELECT COUNT(*)::int FROM schemes WHERE verification_status = 'verified') AS approved_schemes,
           (SELECT COUNT(*)::int FROM scheme_updates WHERE update_type = 'ai_candidate' AND approval_status = 'rejected') AS rejected_candidates`
      ),
      db.query<{
        id: string;
        scheme_name: string;
        source_url: string;
        update_type: string | null;
        approval_status: string | null;
        discovered_at: Date | string | null;
      }>(
        `SELECT id, scheme_name, source_url, update_type, approval_status, discovered_at
         FROM scheme_updates
         ORDER BY discovered_at DESC NULLS LAST
         LIMIT 8`
      ),
    ]);

    const row = statsResult.rows[0];
    const stats: AdminStats = {
      pendingCandidates: row?.pending_candidates ?? 0,
      approvedSchemes: row?.approved_schemes ?? 0,
      rejectedCandidates: row?.rejected_candidates ?? 0,
    };

    const recentActivity: RecentActivityItem[] = activityResult.rows.map(
      (item) => ({
        id: item.id,
        schemeName: item.scheme_name,
        sourceUrl: item.source_url,
        updateType: item.update_type ?? "unknown",
        approvalStatus: item.approval_status ?? "pending",
        discoveredAt: item.discovered_at
          ? new Date(item.discovered_at).toISOString()
          : null,
      })
    );

    return NextResponse.json({
      success: true,
      stats,
      recentActivity,
    });
  } catch {
    console.error("Failed to fetch admin stats.");
    return NextResponse.json(
      { success: false, message: "Failed to retrieve dashboard statistics." },
      { status: 500 }
    );
  }
}
