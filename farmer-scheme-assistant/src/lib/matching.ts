import { db } from "@/lib/db";
import { queryVerifiedSchemes } from "@/lib/schemes-db";
import type { LandholdingType, Scheme } from "@/types/rythu";

export const PRELIMINARY_MATCH_DISCLAIMER =
  "Preliminary match only based on basic profile details. This does not confirm official eligibility or approve any application.";

export interface MatchableFarmer {
  id: string;
  landholding_type: LandholdingType;
  land_area: number | null;
  crops: string[];
}

export interface PreliminarySchemeMatch {
  schemeId: string;
  schemeCode: string;
  schemeName: string;
  governmentLevel: Scheme["governmentLevel"];
  category: string;
  matchStatus: "potential";
  isPreliminary: true;
  matchReasons: string[];
  disclaimer: string;
}

/**
 * Pure preliminary matching logic.
 * Compares landholding type, crops, and explicit land-area bounds against
 * verified scheme eligibility metadata. Never auto-approves applications.
 */
export function evaluatePreliminaryMatches(
  farmer: MatchableFarmer,
  schemes: Scheme[]
): PreliminarySchemeMatch[] {
  const farmerCropsLower = farmer.crops.map((c) => c.trim().toLowerCase());
  const matches: PreliminarySchemeMatch[] = [];

  for (const scheme of schemes) {
    const meta = scheme.eligibilityMeta;
    const reasons: string[] = [];

    if (meta?.landholdingTypes && meta.landholdingTypes.length > 0) {
      if (!meta.landholdingTypes.includes(farmer.landholding_type)) {
        continue;
      }
      reasons.push(`Supports ${farmer.landholding_type} cultivators`);
    }

    if (
      meta?.minLandArea !== undefined &&
      meta.minLandArea !== null &&
      farmer.land_area !== null
    ) {
      if (farmer.land_area < meta.minLandArea) {
        continue;
      }
      if (meta.minLandArea > 0) {
        reasons.push(`Meets minimum land area (${meta.minLandArea}+ acres)`);
      }
    }

    if (
      meta?.maxLandArea !== undefined &&
      meta.maxLandArea !== null &&
      farmer.land_area !== null &&
      farmer.land_area > meta.maxLandArea
    ) {
      continue;
    }

    if (meta?.crops && meta.crops.length > 0) {
      if (farmerCropsLower.length > 0) {
        const schemeCropsLower = meta.crops.map((c) => c.toLowerCase());
        const overlapping = farmer.crops.filter((crop) =>
          schemeCropsLower.some(
            (sc) =>
              sc.includes(crop.toLowerCase()) ||
              crop.toLowerCase().includes(sc)
          )
        );
        if (overlapping.length === 0) {
          continue;
        }
        reasons.push(`Covers crop(s): ${overlapping.join(", ")}`);
      }
    }

    if (reasons.length === 0) {
      reasons.push("General agricultural support scheme");
    }

    matches.push({
      schemeId: scheme.uuid ?? scheme.id,
      schemeCode: scheme.schemeCode ?? scheme.id,
      schemeName: scheme.name,
      governmentLevel: scheme.governmentLevel,
      category: scheme.category,
      matchStatus: "potential",
      isPreliminary: true,
      matchReasons: reasons,
      disclaimer: PRELIMINARY_MATCH_DISCLAIMER,
    });
  }

  return matches;
}

/**
 * Loads a farmer and verified schemes from PostgreSQL, computes preliminary matches,
 * and optionally records potential matches in scheme_matches for future n8n workflows.
 */
export async function findPreliminaryMatchesForFarmer(
  farmerId: string,
  options: { persist?: boolean } = {}
): Promise<{
  found: boolean;
  matches: PreliminarySchemeMatch[];
}> {
  const farmerResult = await db.query<{
    id: string;
    landholding_type: LandholdingType;
    land_area: string | number | null;
    crops: string[] | null;
  }>(
    `SELECT id, landholding_type, land_area, crops
     FROM farmers
     WHERE id = $1
     LIMIT 1`,
    [farmerId]
  );

  if (farmerResult.rows.length === 0) {
    return { found: false, matches: [] };
  }

  const row = farmerResult.rows[0];
  const farmer: MatchableFarmer = {
    id: row.id,
    landholding_type: row.landholding_type,
    land_area: row.land_area !== null ? Number(row.land_area) : null,
    crops: row.crops ?? [],
  };

  const { schemes } = await queryVerifiedSchemes({ page: 1, limit: 50 });
  const matches = evaluatePreliminaryMatches(farmer, schemes);

  if (options.persist && matches.length > 0) {
    for (const match of matches) {
      const existing = await db.query(
        `SELECT id FROM scheme_matches
         WHERE farmer_id = $1 AND scheme_id = $2
         LIMIT 1`,
        [farmer.id, match.schemeId]
      );
      if (existing.rows.length === 0) {
        await db.query(
          `INSERT INTO scheme_matches (farmer_id, scheme_id, match_status)
           VALUES ($1, $2, 'potential')`,
          [farmer.id, match.schemeId]
        );
      }
    }
  }

  return { found: true, matches };
}
