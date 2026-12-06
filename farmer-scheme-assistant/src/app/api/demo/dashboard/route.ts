import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { isDemoModeEnabled } from "@/lib/demo-mode";

export async function GET() {
  const unauthorized = await requireAdminApiAuth();
  if (unauthorized) return unauthorized;

  try {
    const [
      schemeStats,
      latestRunResult,
      runsResult,
      matchCountResult,
      demoNotifCountResult,
    ] = await Promise.all([
      db.query<{
        total_demo_schemes: number;
        official_count: number;
        third_party_count: number;
      }>(
        `SELECT
           COUNT(*)::int AS total_demo_schemes,
           COUNT(*) FILTER (WHERE eligibility->>'sourceClassification' = 'official')::int AS official_count,
           COUNT(*) FILTER (WHERE COALESCE(eligibility->>'sourceClassification', 'third_party') = 'third_party')::int AS third_party_count
         FROM schemes
         WHERE verification_status = 'demo_discovery'`
      ),
      db.query<{
        id: string;
        schemes_discovered: number;
        started_at: Date | string;
      }>(
        `SELECT id, schemes_discovered, started_at
         FROM demo_runs
         ORDER BY started_at DESC
         LIMIT 1`
      ),
      db.query<{
        id: string;
        started_at: Date | string;
        completed_at: Date | string | null;
        sources_processed: number;
        schemes_discovered: number;
        matches_created: number;
        notifications_created: number;
        status: string;
      }>(
        `SELECT id, started_at, completed_at, sources_processed,
                schemes_discovered, matches_created, notifications_created, status
         FROM demo_runs
         ORDER BY started_at DESC
         LIMIT 10`
      ),
      db.query<{ total: number }>(
        `SELECT COUNT(*)::int AS total FROM scheme_matches`
      ),
      db.query<{ total: number }>(
        `SELECT COUNT(*)::int AS total FROM notifications WHERE notification_status = 'sent_demo'`
      ),
    ]);

    const sRow = schemeStats.rows[0];
    const latestRun = latestRunResult.rows[0];

    return NextResponse.json({
      success: true,
      demoMode: isDemoModeEnabled(),
      stats: {
        totalDiscoveredSchemes: sRow?.total_demo_schemes ?? 0,
        latestRunSchemes: latestRun?.schemes_discovered ?? 0,
        officialSources: sRow?.official_count ?? 0,
        thirdPartySources: sRow?.third_party_count ?? 0,
        potentialMatches: matchCountResult.rows[0]?.total ?? 0,
        demoSmsGenerated: demoNotifCountResult.rows[0]?.total ?? 0,
      },
      recentRuns: runsResult.rows.map((r) => ({
        id: r.id,
        startedAt: new Date(r.started_at).toISOString(),
        completedAt: r.completed_at
          ? new Date(r.completed_at).toISOString()
          : null,
        sourcesProcessed: r.sources_processed,
        schemesDiscovered: r.schemes_discovered,
        matchesCreated: r.matches_created,
        notificationsCreated: r.notifications_created,
        status: r.status,
      })),
    });
  } catch {
    console.error("Failed to fetch demo dashboard stats.");
    return NextResponse.json(
      { success: false, message: "Failed to load demo dashboard." },
      { status: 500 }
    );
  }
}
