import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { db } from "@/lib/db";

interface DbDemoDiscoveryRow {
  id: string;
  run_id: string | null;
  scheme_name: string;
  source_url: string;
  source_type: string | null;
  scheme_data: Record<string, unknown> | null;
  discovered_at: Date | string | null;
}

function asString(value: unknown): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  return null;
}

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(/\r?\n|,(?=\s*[A-Za-z])/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function asConfidence(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value <= 1 && value >= 0 ? Math.round(value * 100) : Math.round(value);
  }
  if (typeof value === "string") {
    const num = Number(value.replace("%", "").trim());
    if (Number.isFinite(num)) {
      return num <= 1 && num >= 0 ? Math.round(num * 100) : Math.round(num);
    }
  }
  return null;
}

export async function GET() {
  const unauthorized = await requireAdminApiAuth();
  if (unauthorized) return unauthorized;

  try {
    const result = await db.query<DbDemoDiscoveryRow>(
      `SELECT id, run_id, scheme_name, source_url, source_type, scheme_data, discovered_at
       FROM demo_discoveries
       ORDER BY discovered_at DESC NULLS LAST`
    );

    const discoveries = result.rows.map((row) => {
      const data = row.scheme_data ?? {};
      return {
        id: row.id,
        runId: row.run_id ?? "unassigned",
        schemeName: row.scheme_name,
        description: asString(data.description ?? data.summary),
        category: asString(data.category),
        governmentLevel: asString(data.government_level ?? data.governmentLevel),
        sourceUrl: row.source_url,
        sourceType: row.source_type ?? asString(data.source_type ?? data.source_classification) ?? "third_party",
        confidence: asConfidence(data.confidence ?? data.confidence_score),
        discoveredAt: row.discovered_at
          ? new Date(row.discovered_at).toISOString()
          : null,
        benefits:
          asString(data.benefits) ??
          (Array.isArray(data.benefits)
            ? asStringArray(data.benefits).join("; ") || null
            : null),
        eligibilityCriteria: asStringArray(
          data.eligibility_criteria ?? data.eligibilityCriteria
        ),
        applicationProcess: asStringArray(
          data.application_process ?? data.applicationProcess
        ),
        requiredDocuments: asStringArray(
          data.required_documents ?? data.requiredDocuments ?? data.requirements
        ),
        applicationDeadline: asString(
          data.application_deadline ?? data.applicationDeadline ?? data.deadline
        ),
      };
    });

    const runIds = Array.from(new Set(discoveries.map((d) => d.runId)));
    const latestRunId = runIds[0] ?? null;
    const latestRunCount = latestRunId
      ? discoveries.filter((d) => d.runId === latestRunId).length
      : 0;

    return NextResponse.json({
      success: true,
      totalDiscoveries: discoveries.length,
      latestRunId,
      latestRunCount,
      runIds,
      discoveries,
    });
  } catch (error: unknown) {
    const pgError = error as { code?: string };
    if (pgError?.code === "42P01") {
      return NextResponse.json({
        success: true,
        totalDiscoveries: 0,
        latestRunId: null,
        latestRunCount: 0,
        runIds: [],
        discoveries: [],
      });
    }
    console.error("Failed to fetch demo discoveries.");
    return NextResponse.json(
      { success: false, message: "Failed to retrieve demo discoveries." },
      { status: 500 }
    );
  }
}
