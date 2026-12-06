import { db } from "@/lib/db";
import type {
  GovernmentLevel,
  Scheme,
  SchemeEligibilityMeta,
  VerificationStatus,
} from "@/types/rythu";

interface DbSchemeRow {
  id: string;
  scheme_code: string;
  name: string;
  description: string | null;
  government_level: string | null;
  category: string | null;
  eligibility: SchemeEligibilityMeta | string | null;
  requirements: string[] | null;
  benefits: string | null;
  application_process: string | null;
  official_url: string | null;
  verification_status: string | null;
  last_verified_at: Date | string | null;
}

function parseEligibility(
  raw: DbSchemeRow["eligibility"]
): SchemeEligibilityMeta {
  if (!raw) {
    return { criteria: [] };
  }
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw) as SchemeEligibilityMeta;
      return {
        criteria: Array.isArray(parsed.criteria) ? parsed.criteria : [],
        landholdingTypes: parsed.landholdingTypes,
        crops: parsed.crops,
        minLandArea: parsed.minLandArea,
        maxLandArea: parsed.maxLandArea,
        isFeatured: parsed.isFeatured,
      };
    } catch {
      return { criteria: [] };
    }
  }
  return {
    criteria: Array.isArray(raw.criteria) ? raw.criteria : [],
    landholdingTypes: raw.landholdingTypes,
    crops: raw.crops,
    minLandArea: raw.minLandArea,
    maxLandArea: raw.maxLandArea,
    isFeatured: raw.isFeatured,
  };
}

function parseApplicationProcess(raw: string | null): string[] {
  if (!raw) return [];
  const trimmed = raw.trim();
  if (trimmed.startsWith("[")) {
    try {
      const arr = JSON.parse(trimmed);
      if (Array.isArray(arr)) {
        return arr.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch {
      // Fallback to newline splitting
    }
  }
  return trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function formatDateOnly(value: Date | string | null): string {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export function mapDbRowToScheme(row: DbSchemeRow): Scheme {
  const eligibilityMeta = parseEligibility(row.eligibility);
  const governmentLevel: GovernmentLevel =
    row.government_level === "Central" ? "Central" : "Andhra Pradesh";
  const verificationStatus: VerificationStatus =
    row.verification_status === "pending" ||
    row.verification_status === "rejected"
      ? row.verification_status
      : "verified";

  return {
    id: row.scheme_code,
    uuid: row.id,
    schemeCode: row.scheme_code,
    name: row.name,
    description: row.description ?? "",
    governmentLevel,
    category: row.category ?? "General",
    eligibilityCriteria: eligibilityMeta.criteria,
    requiredDetails: row.requirements ?? [],
    benefits: row.benefits ?? "",
    applicationInstructions: parseApplicationProcess(row.application_process),
    officialSourceUrl: row.official_url ?? "",
    lastVerifiedDate: formatDateOnly(row.last_verified_at),
    verificationStatus,
    isFeatured: Boolean(eligibilityMeta.isFeatured),
    eligibilityMeta,
  };
}

export async function queryVerifiedSchemes(options: {
  query?: string;
  governmentLevel?: GovernmentLevel | "All";
  category?: string | "All";
  featuredOnly?: boolean;
  page?: number;
  limit?: number;
}) {
  const conditions: string[] = ["verification_status = 'verified'"];
  const params: unknown[] = [];

  if (options.governmentLevel && options.governmentLevel !== "All") {
    params.push(options.governmentLevel);
    conditions.push(`government_level = $${params.length}`);
  }

  if (options.category && options.category !== "All") {
    params.push(options.category);
    conditions.push(`category = $${params.length}`);
  }

  if (options.featuredOnly) {
    conditions.push(`COALESCE((eligibility->>'isFeatured')::boolean, false) = true`);
  }

  const trimmedQuery = options.query?.trim();
  if (trimmedQuery) {
    params.push(`%${trimmedQuery}%`);
    const idx = params.length;
    conditions.push(
      `(name ILIKE $${idx} OR COALESCE(description, '') ILIKE $${idx} OR COALESCE(category, '') ILIKE $${idx} OR COALESCE(benefits, '') ILIKE $${idx})`
    );
  }

  const whereClause = `WHERE ${conditions.join(" AND ")}`;

  const page = options.page && options.page >= 1 ? Math.floor(options.page) : 1;
  const limit =
    options.limit && options.limit >= 1
      ? Math.min(Math.floor(options.limit), 50)
      : 20;
  const offset = (page - 1) * limit;

  const countSql = `SELECT COUNT(*)::int AS total FROM schemes ${whereClause}`;
  const dataSql = `
    SELECT id, scheme_code, name, description, government_level, category,
           eligibility, requirements, benefits, application_process,
           official_url, verification_status, last_verified_at
    FROM schemes
    ${whereClause}
    ORDER BY COALESCE((eligibility->>'isFeatured')::boolean, false) DESC, created_at ASC
    LIMIT $${params.length + 1} OFFSET $${params.length + 2}
  `;

  const [countResult, dataResult, categoriesResult] = await Promise.all([
    db.query<{ total: number }>(countSql, params),
    db.query<DbSchemeRow>(dataSql, [...params, limit, offset]),
    db.query<{ category: string }>(
      `SELECT DISTINCT category FROM schemes WHERE verification_status = 'verified' AND category IS NOT NULL ORDER BY category ASC`
    ),
  ]);

  const total = countResult.rows[0]?.total ?? 0;

  return {
    schemes: dataResult.rows.map(mapDbRowToScheme),
    categories: categoriesResult.rows.map((r) => r.category),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getVerifiedSchemeByIdOrCode(
  idOrCode: string
): Promise<Scheme | null> {
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      idOrCode
    );

  const sql = isUuid
    ? `SELECT id, scheme_code, name, description, government_level, category,
              eligibility, requirements, benefits, application_process,
              official_url, verification_status, last_verified_at
       FROM schemes
       WHERE id = $1 AND verification_status = 'verified'
       LIMIT 1`
    : `SELECT id, scheme_code, name, description, government_level, category,
              eligibility, requirements, benefits, application_process,
              official_url, verification_status, last_verified_at
       FROM schemes
       WHERE scheme_code = $1 AND verification_status = 'verified'
       LIMIT 1`;

  const result = await db.query<DbSchemeRow>(sql, [idOrCode]);
  if (result.rows.length === 0) {
    return null;
  }
  return mapDbRowToScheme(result.rows[0]);
}

export async function getVerifiedFeaturedSchemes(): Promise<Scheme[]> {
  const result = await queryVerifiedSchemes({
    featuredOnly: true,
    page: 1,
    limit: 3,
  });
  return result.schemes;
}
