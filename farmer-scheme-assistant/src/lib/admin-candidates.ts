import type { PoolClient } from "pg";
import { z } from "zod";
import { GOVERNMENT_LEVELS, LANDHOLDING_TYPES } from "@/lib/validators";
import type { GovernmentLevel, LandholdingType } from "@/types/rythu";

export interface DbSchemeUpdateRow {
  id: string;
  scheme_name: string;
  source_url: string;
  update_type: string | null;
  extracted_data: Record<string, unknown> | null;
  approval_status: string | null;
  discovered_at: Date | string | null;
}

export interface AdminCandidate {
  id: string;
  schemeName: string;
  schemeCodeHint: string | null;
  changeType: string;
  previousValue: string | null;
  newValue: string | null;
  description: string | null;
  governmentLevel: GovernmentLevel | string | null;
  category: string | null;
  eligibilityCriteria: string[];
  eligibleLandholdingTypes: string[];
  eligibleCrops: string[];
  requiredDocuments: string[];
  benefits: string | null;
  applicationProcess: string[];
  applicationDeadline: string | null;
  officialSourceUrl: string;
  evidenceExcerpt: string | null;
  confidenceScore: number | null;
  discoveredAt: string | null;
  updateType: string;
  approvalStatus: string;
  rejectionReason: string | null;
  reviewedAt: string | null;
  publishedSchemeId: string | null;
  publishedSchemeCode: string | null;
}

export interface AdminStats {
  pendingCandidates: number;
  approvedSchemes: number;
  rejectedCandidates: number;
}

export interface RecentActivityItem {
  id: string;
  schemeName: string;
  sourceUrl: string;
  updateType: string;
  approvalStatus: string;
  discoveredAt: string | null;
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

function asConfidenceScore(value: unknown): number | null {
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

function formatIsoTimestamp(value: Date | string | null): string | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function normalizeCandidateRow(row: DbSchemeUpdateRow): AdminCandidate {
  const data = row.extracted_data ?? {};

  const eligibilityObj =
    data.eligibility && typeof data.eligibility === "object" && !Array.isArray(data.eligibility)
      ? (data.eligibility as Record<string, unknown>)
      : null;

  const eligibilityCriteria = asStringArray(
    data.eligibilityCriteria ??
      data.eligibility_criteria ??
      eligibilityObj?.criteria ??
      (Array.isArray(data.eligibility) ? data.eligibility : undefined)
  );

  const eligibleLandholdingTypes = asStringArray(
    data.eligibleLandholdingTypes ??
      data.eligible_landholding_types ??
      data.landholdingTypes ??
      data.landholding_types ??
      eligibilityObj?.landholdingTypes
  );

  const eligibleCrops = asStringArray(
    data.eligibleCrops ??
      data.eligible_crops ??
      data.crops ??
      eligibilityObj?.crops
  );

  const requiredDocuments = asStringArray(
    data.requiredDocuments ??
      data.required_documents ??
      data.requirements ??
      data.requiredDetails
  );

  const applicationProcess = asStringArray(
    data.applicationProcess ??
      data.application_process ??
      data.applicationInstructions
  );

  return {
    id: row.id,
    schemeName: asString(data.schemeName ?? data.scheme_name ?? data.name) ?? row.scheme_name,
    schemeCodeHint: asString(data.schemeCode ?? data.scheme_code),
    changeType: asString(data.changeType ?? data.change_type) ?? "new_scheme",
    previousValue: asString(data.previousValue ?? data.previous_value),
    newValue: asString(data.newValue ?? data.new_value),
    description: asString(data.description ?? data.summary ?? data.metaDescription),
    governmentLevel: asString(data.governmentLevel ?? data.government_level),
    category: asString(data.category),
    eligibilityCriteria,
    eligibleLandholdingTypes,
    eligibleCrops,
    requiredDocuments,
    benefits:
      asString(data.benefits) ??
      (Array.isArray(data.benefits)
        ? asStringArray(data.benefits).join("; ") || null
        : null),
    applicationProcess,
    applicationDeadline: asString(
      data.applicationDeadline ?? data.application_deadline ?? data.deadline
    ),
    officialSourceUrl:
      asString(data.officialSourceUrl ?? data.official_url ?? data.sourceUrl) ??
      row.source_url,
    evidenceExcerpt: asString(
      data.evidenceExcerpt ??
        data.evidence_excerpt ??
        data.evidence ??
        data.textExcerpt
    ),
    confidenceScore: asConfidenceScore(
      data.confidenceScore ?? data.confidence_score ?? data.confidence
    ),
    discoveredAt: formatIsoTimestamp(row.discovered_at),
    updateType: row.update_type ?? "ai_candidate",
    approvalStatus: row.approval_status ?? "pending",
    rejectionReason: asString(data.rejectionReason ?? data.rejection_reason),
    reviewedAt: asString(data.reviewedAt ?? data.reviewed_at),
    publishedSchemeId: asString(data.publishedSchemeId),
    publishedSchemeCode: asString(data.publishedSchemeCode),
  };
}

export const approveCandidateSchema = z.object({
  schemeName: z.string().trim().min(3, "Scheme name must be at least 3 characters.").max(200),
  description: z.string().trim().min(10, "Scheme description is required (min 10 chars).").max(4000),
  governmentLevel: z.enum(GOVERNMENT_LEVELS, {
    error: "Government level must be 'Central' or 'Andhra Pradesh'.",
  }),
  category: z.string().trim().min(2, "Category is required.").max(100),
  eligibilityCriteria: z.array(z.string().trim().min(1)).default([]),
  eligibleLandholdingTypes: z.array(z.enum(LANDHOLDING_TYPES)).default([]),
  eligibleCrops: z.array(z.string().trim().min(1)).default([]),
  requiredDocuments: z.array(z.string().trim().min(1)).default([]),
  benefits: z.string().trim().min(5, "Benefits summary is required.").max(3000),
  applicationProcess: z.array(z.string().trim().min(1)).min(1, "At least one application step is required."),
  officialSourceUrl: z.string().trim().url("Official source URL must be a valid URL."),
  applicationDeadline: z.string().trim().nullable().optional(),
  evidenceExcerpt: z.string().trim().nullable().optional(),
  schemeCodeHint: z.string().trim().nullable().optional(),
});

export const rejectCandidateSchema = z.object({
  rejectionReason: z
    .string()
    .trim()
    .max(1000, "Rejection reason must be under 1000 characters.")
    .optional()
    .default(""),
});

export function normalizeGovernmentLevelForApproval(
  raw: string | null
): GovernmentLevel {
  if (!raw) return "Andhra Pradesh";
  const lower = raw.toLowerCase();
  if (lower.includes("central") || lower.includes("india") || lower.includes("union")) {
    return "Central";
  }
  return "Andhra Pradesh";
}

export function normalizeLandholdingTypesForApproval(
  values: string[]
): LandholdingType[] {
  const valid = new Set<LandholdingType>(LANDHOLDING_TYPES);
  const matched: LandholdingType[] = [];
  for (const val of values) {
    const lower = val.toLowerCase();
    if (lower.includes("owner") && valid.has("Owner")) matched.push("Owner");
    else if (lower.includes("tenant") && valid.has("Tenant")) matched.push("Tenant");
    else if (lower.includes("landless") && valid.has("Landless cultivator"))
      matched.push("Landless cultivator");
  }
  return Array.from(new Set(matched));
}

function slugifySchemeCode(input: string): string {
  const slug = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
  return slug || "scheme-candidate";
}

export async function generateUniqueSchemeCode(
  client: PoolClient,
  schemeName: string,
  preferredCode?: string | null
): Promise<string> {
  const baseSlug = slugifySchemeCode(preferredCode || schemeName);

  const existingBase = await client.query(
    "SELECT 1 FROM schemes WHERE scheme_code = $1 LIMIT 1",
    [baseSlug]
  );
  if (existingBase.rows.length === 0) {
    return baseSlug;
  }

  for (let suffix = 2; suffix <= 50; suffix += 1) {
    const candidate = `${baseSlug.slice(0, 64)}-${suffix}`;
    const check = await client.query(
      "SELECT 1 FROM schemes WHERE scheme_code = $1 LIMIT 1",
      [candidate]
    );
    if (check.rows.length === 0) {
      return candidate;
    }
  }

  return `${baseSlug.slice(0, 56)}-${Date.now().toString(36)}`;
}
