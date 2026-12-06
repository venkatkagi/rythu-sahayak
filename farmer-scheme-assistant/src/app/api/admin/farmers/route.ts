import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { evaluatePreliminaryMatches } from "@/lib/matching";
import { queryVerifiedSchemes } from "@/lib/schemes-db";
import type { LandholdingType } from "@/types/rythu";

export async function GET(request: Request) {
  const unauthorized = await requireAdminApiAuth();
  if (unauthorized) return unauthorized;

  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") ?? "").trim();
  const district = (searchParams.get("district") ?? "All").trim();

  try {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (district && district !== "All") {
      params.push(district);
      conditions.push(`district = $${params.length}`);
    }

    if (query) {
      params.push(`%${query}%`);
      const idx = params.length;
      conditions.push(
        `(full_name ILIKE $${idx} OR village ILIKE $${idx} OR district ILIKE $${idx} OR array_to_string(crops, ',') ILIKE $${idx})`
      );
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const [farmersResult, districtsResult, notifCountsResult, schemesData] =
      await Promise.all([
        db.query<{
          id: string;
          full_name: string;
          mobile_number: string;
          village: string;
          district: string;
          landholding_type: LandholdingType;
          land_area: string | number | null;
          crops: string[] | null;
          created_at: Date | string;
        }>(
          `SELECT id, full_name, mobile_number, village, district,
                  landholding_type, land_area, crops, created_at
           FROM farmers
           ${whereClause}
           ORDER BY created_at DESC`,
          params
        ),
        db.query<{ district: string }>(
          `SELECT DISTINCT district FROM farmers WHERE district IS NOT NULL ORDER BY district ASC`
        ),
        db.query<{ farmer_id: string; count: number }>(
          `SELECT farmer_id, COUNT(*)::int AS count
           FROM notifications
           GROUP BY farmer_id`
        ),
        queryVerifiedSchemes({ page: 1, limit: 50 }),
      ]);

    const notifCountMap = new Map<string, number>();
    for (const row of notifCountsResult.rows) {
      notifCountMap.set(row.farmer_id, row.count);
    }

    const farmers = farmersResult.rows.map((row) => {
      const landArea = row.land_area !== null ? Number(row.land_area) : null;
      const crops = row.crops ?? [];
      const matches = evaluatePreliminaryMatches(
        {
          id: row.id,
          landholding_type: row.landholding_type,
          land_area: landArea,
          crops,
        },
        schemesData.schemes
      );

      return {
        id: row.id,
        fullName: row.full_name,
        mobileNumber: row.mobile_number,
        village: row.village,
        district: row.district,
        landholdingType: row.landholding_type,
        landArea,
        crops,
        createdAt: new Date(row.created_at).toISOString(),
        matchCount: matches.length,
        notificationCount: notifCountMap.get(row.id) ?? 0,
      };
    });

    return NextResponse.json({
      success: true,
      farmers,
      districts: districtsResult.rows.map((r) => r.district),
    });
  } catch {
    console.error("Failed to fetch admin farmers list.");
    return NextResponse.json(
      { success: false, message: "Failed to retrieve farmers." },
      { status: 500 }
    );
  }
}
