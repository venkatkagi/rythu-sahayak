import { z } from "zod";
import {
  normalizeGovernmentLevelForApproval,
  normalizeLandholdingTypesForApproval,
} from "@/lib/admin-candidates";
import { db } from "@/lib/db";
import { evaluatePreliminaryMatches } from "@/lib/matching";
import { buildDemoSmsMessage } from "@/lib/notifications";
import { mapDbRowToScheme } from "@/lib/schemes-db";
import type { LandholdingType, Scheme } from "@/types/rythu";

export function isDemoModeEnabled(): boolean {
  return process.env.DEMO_MODE === "true";
}

const stringOrArrayToArray = z
  .union([z.array(z.string()), z.string(), z.null(), z.undefined()])
  .transform((val) => {
    if (Array.isArray(val)) {
      return val.map((item) => String(item).trim()).filter(Boolean);
    }
    if (typeof val === "string") {
      return val
        .split(/\r?\n|,(?=\s*[A-Za-z])/)
        .map((item) => item.trim())
        .filter(Boolean);
    }
    return [];
  });

const stringOrArrayToText = z
  .union([z.array(z.string()), z.string(), z.null(), z.undefined()])
  .transform((val) => {
    if (Array.isArray(val)) {
      return val.map((item) => String(item).trim()).filter(Boolean).join("; ");
    }
    if (typeof val === "string") {
      return val.trim();
    }
    return "";
  });

export const demoDiscoveredSchemeSchema = z.object({
  scheme_name: z.string().trim().min(2, "Scheme name is required.").max(200),
  description: z.string().trim().optional().default(""),
  government_level: z.string().trim().nullable().optional(),
  category: z.string().trim().optional().default("Agriculture"),
  eligibility_criteria: stringOrArrayToArray,
  eligible_landholding_types: stringOrArrayToArray,
  eligible_crops: stringOrArrayToArray,
  benefits: stringOrArrayToText,
  required_documents: stringOrArrayToArray,
  application_process: stringOrArrayToArray,
  application_deadline: z.string().trim().nullable().optional(),
  official_application_url: z.string().trim().nullable().optional(),
  source_url: z.string().trim().min(1, "source_url is required."),
  evidence_excerpt: z.string().trim().nullable().optional(),
  source_classification: z
    .enum(["official", "third_party"])
    .optional()
    .default("third_party"),
  confidence: z.number().min(0).max(1).optional().default(0.7),
});

export const demoDiscoverPayloadSchema = z.object({
  sources_processed: z.number().int().min(0).optional().default(1),
  schemes: z.array(demoDiscoveredSchemeSchema).default([]),
});

export type DemoDiscoveredSchemeInput = z.infer<typeof demoDiscoveredSchemeSchema>;

function slugifyDemoCode(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `demo-${base || "scheme"}`;
}

export interface DemoRunResult {
  demoRunId: string;
  sourcesProcessed: number;
  schemesDiscovered: number;
  matchesCreated: number;
  notificationsCreated: number;
}

export async function executeDemoDiscoveryRun(
  sourcesProcessed: number,
  discoveredSchemes: DemoDiscoveredSchemeInput[]
): Promise<DemoRunResult> {
  const runInsert = await db.query<{ id: string }>(
    `INSERT INTO demo_runs (sources_processed, status)
     VALUES ($1, 'running')
     RETURNING id`,
    [sourcesProcessed]
  );
  const demoRunId = runInsert.rows[0].id;

  let schemesDiscovered = 0;
  let matchesCreated = 0;
  let notificationsCreated = 0;

  try {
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

    for (const item of discoveredSchemes) {
      const demoCode = slugifyDemoCode(item.scheme_name);
      const govLevel = normalizeGovernmentLevelForApproval(
        item.government_level ?? null
      );
      const landholdingTypes = normalizeLandholdingTypesForApproval(
        item.eligible_landholding_types
      );
      const officialUrl =
        item.official_application_url && item.official_application_url.length > 0
          ? item.official_application_url
          : item.source_url;

      const eligibilityPayload = {
        criteria: item.eligibility_criteria,
        landholdingTypes,
        crops: item.eligible_crops,
        applicationDeadline: item.application_deadline ?? null,
        evidenceExcerpt: item.evidence_excerpt ?? null,
        sourceClassification: item.source_classification,
        sourceUrl: item.source_url,
        confidence: item.confidence,
        demoMode: true,
        lastDemoRunId: demoRunId,
      };

      // Never overwrite a genuine 'verified' scheme; upsert only 'demo_discovery'
      const existingScheme = await db.query<{
        id: string;
        verification_status: string | null;
      }>(
        `SELECT id, verification_status
         FROM schemes
         WHERE scheme_code = $1
         LIMIT 1`,
        [demoCode]
      );

      let schemeRow: Scheme | null = null;

      if (existingScheme.rows.length === 0) {
        const inserted = await db.query(
          `INSERT INTO schemes (
            scheme_code, name, description, government_level, category,
            eligibility, requirements, benefits, application_process,
            official_url, verification_status, last_verified_at
          )
          VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9, $10, 'demo_discovery', NOW())
          RETURNING id, scheme_code, name, description, government_level, category,
                    eligibility, requirements, benefits, application_process,
                    official_url, verification_status, last_verified_at`,
          [
            demoCode,
            item.scheme_name,
            item.description || "Details extracted during college demo run.",
            govLevel,
            item.category || "Agriculture",
            JSON.stringify(eligibilityPayload),
            item.required_documents,
            item.benefits || "See official source for benefit details.",
            item.application_process.join("\n"),
            officialUrl,
          ]
        );
        schemeRow = mapDbRowToScheme(inserted.rows[0]);
      } else if (existingScheme.rows[0].verification_status === "demo_discovery") {
        const updated = await db.query(
          `UPDATE schemes
           SET description = $2,
               government_level = $3,
               category = $4,
               eligibility = $5::jsonb,
               requirements = $6,
               benefits = $7,
               application_process = $8,
               official_url = $9,
               last_verified_at = NOW(),
               updated_at = NOW()
           WHERE id = $1
           RETURNING id, scheme_code, name, description, government_level, category,
                     eligibility, requirements, benefits, application_process,
                     official_url, verification_status, last_verified_at`,
          [
            existingScheme.rows[0].id,
            item.description || "Details extracted during college demo run.",
            govLevel,
            item.category || "Agriculture",
            JSON.stringify(eligibilityPayload),
            item.required_documents,
            item.benefits || "See official source for benefit details.",
            item.application_process.join("\n"),
            officialUrl,
          ]
        );
        schemeRow = mapDbRowToScheme(updated.rows[0]);
      }

      // Always record a new discovery-run history row in scheme_updates
      await db.query(
        `INSERT INTO scheme_updates (
          scheme_name, source_url, update_type, extracted_data, approval_status
        )
        VALUES ($1, $2, 'demo_discovery', $3::jsonb, 'demo_auto')`,
        [
          item.scheme_name,
          item.source_url,
          JSON.stringify({
            demoRunId,
            sourceClassification: item.source_classification,
            confidence: item.confidence,
            evidenceExcerpt: item.evidence_excerpt ?? null,
            demoSchemeCode: demoCode,
          }),
        ]
      );

      schemesDiscovered += 1;

      if (!schemeRow || !schemeRow.uuid) {
        continue;
      }

      // Match against registered farmers & generate repeatable per-run demo SMS
      for (const farmer of farmersResult.rows) {
        const matches = evaluatePreliminaryMatches(
          {
            id: farmer.id,
            landholding_type: farmer.landholding_type,
            land_area:
              farmer.land_area !== null ? Number(farmer.land_area) : null,
            crops: farmer.crops ?? [],
          },
          [schemeRow]
        );

        if (matches.length === 0) {
          continue;
        }

        // Record potential match in scheme_matches if not already recorded
        const existingMatch = await db.query(
          `SELECT id FROM scheme_matches
           WHERE farmer_id = $1 AND scheme_id = $2
           LIMIT 1`,
          [farmer.id, schemeRow.uuid]
        );
        if (existingMatch.rows.length === 0) {
          await db.query(
            `INSERT INTO scheme_matches (farmer_id, scheme_id, match_status)
             VALUES ($1, $2, 'potential')`,
            [farmer.id, schemeRow.uuid]
          );
          matchesCreated += 1;
        }

        try {
          const messageContent = buildDemoSmsMessage(
            farmer.full_name,
            schemeRow
          );
          const notifInsert = await db.query<{ id: string }>(
            `INSERT INTO notifications (
              farmer_id, scheme_id, mobile_number, message_content,
              notification_status, sent_at, demo_run_id
            )
            VALUES ($1, $2, $3, $4, 'sent_demo', NOW(), $5)
            ON CONFLICT (farmer_id, scheme_id, demo_run_id)
              WHERE demo_run_id IS NOT NULL
              DO NOTHING
            RETURNING id`,
            [
              farmer.id,
              schemeRow.uuid,
              farmer.mobile_number,
              messageContent,
              demoRunId,
            ]
          );
          if (notifInsert.rows.length > 0) {
            notificationsCreated += 1;
          }
        } catch {
          // Isolate per-farmer notification failure
        }
      }
    }

    await db.query(
      `UPDATE demo_runs
       SET completed_at = NOW(),
           schemes_discovered = $2,
           matches_created = $3,
           notifications_created = $4,
           status = 'completed'
       WHERE id = $1`,
      [demoRunId, schemesDiscovered, matchesCreated, notificationsCreated]
    );

    return {
      demoRunId,
      sourcesProcessed,
      schemesDiscovered,
      matchesCreated,
      notificationsCreated,
    };
  } catch (error) {
    await db
      .query(
        `UPDATE demo_runs SET completed_at = NOW(), status = 'failed' WHERE id = $1`,
        [demoRunId]
      )
      .catch(() => undefined);
    throw error;
  }
}
