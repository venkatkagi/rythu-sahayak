import { db } from "@/lib/db";
import { evaluatePreliminaryMatches } from "@/lib/matching";
import { getVerifiedSchemeByIdOrCode } from "@/lib/schemes-db";
import type { LandholdingType, Scheme } from "@/types/rythu";

export interface DispatchSummary {
  found: boolean;
  schemeId: string | null;
  schemeName: string | null;
  matched: number;
  sentDemo: number;
  skippedDuplicate: number;
  failed: number;
}

export function buildDemoSmsMessage(
  farmerName: string,
  scheme: Scheme
): string {
  const eligibilitySummary =
    scheme.eligibilityCriteria[0] ??
    "Check eligibility at your local RBK or official portal.";
  const benefitSummary = scheme.benefits.slice(0, 140);
  const url = scheme.officialSourceUrl || "https://rythusahayak.local";

  return `[DEMO SMS - NOT DELIVERED] Namaste ${farmerName}, you may be eligible for ${scheme.name}. Benefit: ${benefitSummary} Eligibility: ${eligibilitySummary} Apply: ${url}`;
}

/**
 * Automatically matches verified schemes against registered farmers and records
 * simulated SMS notifications ('sent_demo') in PostgreSQL.
 * Safe for retries: uses ON CONFLICT (farmer_id, scheme_id) DO NOTHING.
 * Isolates per-farmer failures so one failure never stops other farmers.
 */
export async function dispatchDemoNotificationsForScheme(
  schemeIdOrCode: string
): Promise<DispatchSummary> {
  const scheme = await getVerifiedSchemeByIdOrCode(schemeIdOrCode);
  if (!scheme || !scheme.uuid || scheme.verificationStatus !== "verified") {
    return {
      found: false,
      schemeId: null,
      schemeName: null,
      matched: 0,
      sentDemo: 0,
      skippedDuplicate: 0,
      failed: 0,
    };
  }

  const farmersResult = await db.query<{
    id: string;
    full_name: string;
    mobile_number: string;
    landholding_type: LandholdingType;
    land_area: string | number | null;
    crops: string[] | null;
  }>(
    `SELECT id, full_name, mobile_number, landholding_type, land_area, crops
     FROM farmers
     ORDER BY created_at ASC`
  );

  let matched = 0;
  let sentDemo = 0;
  let skippedDuplicate = 0;
  let failed = 0;

  for (const farmer of farmersResult.rows) {
    const matches = evaluatePreliminaryMatches(
      {
        id: farmer.id,
        landholding_type: farmer.landholding_type,
        land_area: farmer.land_area !== null ? Number(farmer.land_area) : null,
        crops: farmer.crops ?? [],
      },
      [scheme]
    );

    if (matches.length === 0) {
      continue;
    }

    matched += 1;

    try {
      const messageContent = buildDemoSmsMessage(farmer.full_name, scheme);

      const insertResult = await db.query<{ id: string }>(
        `INSERT INTO notifications (
          farmer_id,
          scheme_id,
          mobile_number,
          message_content,
          notification_status,
          sent_at
        )
        VALUES ($1, $2, $3, $4, 'sent_demo', NOW())
        ON CONFLICT (farmer_id, scheme_id) DO NOTHING
        RETURNING id`,
        [farmer.id, scheme.uuid, farmer.mobile_number, messageContent]
      );

      if (insertResult.rows.length > 0) {
        sentDemo += 1;
      } else {
        skippedDuplicate += 1;
      }
    } catch {
      failed += 1;
      // Best-effort failure recording; never assume DB is reachable if insert failed
      await db
        .query(
          `INSERT INTO notifications (
            farmer_id,
            scheme_id,
            mobile_number,
            message_content,
            notification_status,
            sent_at
          )
          VALUES ($1, $2, $3, $4, 'failed', NULL)
          ON CONFLICT (farmer_id, scheme_id) DO NOTHING`,
          [
            farmer.id,
            scheme.uuid,
            farmer.mobile_number,
            "[DEMO SMS] Failed to record notification.",
          ]
        )
        .catch(() => undefined);
    }
  }

  return {
    found: true,
    schemeId: scheme.uuid,
    schemeName: scheme.name,
    matched,
    sentDemo,
    skippedDuplicate,
    failed,
  };
}
