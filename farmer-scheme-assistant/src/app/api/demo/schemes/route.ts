import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isDemoModeEnabled } from "@/lib/demo-mode";

export async function GET() {
  if (!isDemoModeEnabled()) {
    return NextResponse.json({
      success: true,
      demoMode: false,
      schemes: [],
    });
  }

  try {
    const result = await db.query<{
      id: string;
      scheme_code: string;
      name: string;
      description: string | null;
      government_level: string | null;
      category: string | null;
      eligibility: Record<string, unknown> | null;
      benefits: string | null;
      official_url: string | null;
      last_verified_at: Date | string | null;
    }>(
      `SELECT id, scheme_code, name, description, government_level, category,
              eligibility, benefits, official_url, last_verified_at
       FROM schemes
       WHERE verification_status = 'demo_discovery'
       ORDER BY last_verified_at DESC NULLS LAST`
    );

    return NextResponse.json({
      success: true,
      demoMode: true,
      schemes: result.rows.map((row) => ({
        id: row.scheme_code,
        uuid: row.id,
        name: row.name,
        description: row.description ?? "",
        governmentLevel: row.government_level ?? "Unspecified",
        category: row.category ?? "Agriculture",
        benefits: row.benefits ?? "",
        officialUrl: row.official_url ?? "",
        sourceClassification:
          (row.eligibility?.sourceClassification as string) ?? "third_party",
        sourceUrl:
          (row.eligibility?.sourceUrl as string) ?? row.official_url ?? "",
        discoveredAt: row.last_verified_at
          ? new Date(row.last_verified_at).toISOString()
          : null,
      })),
    });
  } catch {
    console.error("Failed to fetch demo schemes.");
    return NextResponse.json(
      { success: false, message: "Failed to retrieve demo schemes." },
      { status: 500 }
    );
  }
}
