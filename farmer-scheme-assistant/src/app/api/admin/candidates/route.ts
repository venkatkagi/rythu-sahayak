import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import {
  normalizeCandidateRow,
  type DbSchemeUpdateRow,
} from "@/lib/admin-candidates";
import { db } from "@/lib/db";

const ALLOWED_STATUSES = new Set(["pending", "approved", "rejected", "all"]);

export async function GET(request: Request) {
  const unauthorized = await requireAdminApiAuth();
  if (unauthorized) return unauthorized;

  const { searchParams } = new URL(request.url);
  const rawStatus = (searchParams.get("status") ?? "pending").toLowerCase();
  const statusFilter = ALLOWED_STATUSES.has(rawStatus) ? rawStatus : "pending";

  try {
    const params: unknown[] = ["ai_candidate"];
    let whereClause = "WHERE update_type = $1";

    if (statusFilter !== "all") {
      params.push(statusFilter);
      whereClause += ` AND approval_status = $${params.length}`;
    }

    const result = await db.query<DbSchemeUpdateRow>(
      `SELECT id, scheme_name, source_url, update_type, extracted_data, approval_status, discovered_at
       FROM scheme_updates
       ${whereClause}
       ORDER BY discovered_at DESC NULLS LAST`,
      params
    );

    return NextResponse.json({
      success: true,
      candidates: result.rows.map(normalizeCandidateRow),
    });
  } catch {
    console.error("Failed to fetch AI scheme candidates.");
    return NextResponse.json(
      { success: false, message: "Failed to retrieve scheme candidates." },
      { status: 500 }
    );
  }
}
