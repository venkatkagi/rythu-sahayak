import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import {
  approveCandidateSchema,
  generateUniqueSchemeCode,
  normalizeCandidateRow,
  normalizeGovernmentLevelForApproval,
  normalizeLandholdingTypesForApproval,
  type DbSchemeUpdateRow,
} from "@/lib/admin-candidates";
import { db } from "@/lib/db";
import { dispatchDemoNotificationsForScheme } from "@/lib/notifications";
import { uuidSchema } from "@/lib/validators";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_request: Request, context: RouteContext) {
  const unauthorized = await requireAdminApiAuth();
  if (unauthorized) return unauthorized;

  const { id } = await context.params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json(
      { success: false, message: "Invalid candidate ID format." },
      { status: 400 }
    );
  }

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const lockedResult = await client.query<DbSchemeUpdateRow>(
      `SELECT id, scheme_name, source_url, update_type, extracted_data, approval_status, discovered_at
       FROM scheme_updates
       WHERE id = $1
       FOR UPDATE`,
      [parsedId.data]
    );

    if (lockedResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return NextResponse.json(
        { success: false, message: "Candidate record not found." },
        { status: 404 }
      );
    }

    const row = lockedResult.rows[0];

    if (row.update_type !== "ai_candidate") {
      await client.query("ROLLBACK");
      return NextResponse.json(
        {
          success: false,
          message: "Only AI-discovered candidates (ai_candidate) can be approved here.",
        },
        { status: 400 }
      );
    }

    if (row.approval_status !== "pending") {
      await client.query("ROLLBACK");
      return NextResponse.json(
        {
          success: false,
          message: `This candidate has already been ${row.approval_status ?? "processed"}.`,
        },
        { status: 409 }
      );
    }

    const normalized = normalizeCandidateRow(row);
    const candidateForValidation = {
      schemeName: normalized.schemeName,
      description: normalized.description ?? "",
      governmentLevel: normalizeGovernmentLevelForApproval(
        normalized.governmentLevel
      ),
      category: normalized.category ?? "General",
      eligibilityCriteria: normalized.eligibilityCriteria,
      eligibleLandholdingTypes: normalizeLandholdingTypesForApproval(
        normalized.eligibleLandholdingTypes
      ),
      eligibleCrops: normalized.eligibleCrops,
      requiredDocuments: normalized.requiredDocuments,
      benefits: normalized.benefits ?? "",
      applicationProcess:
        normalized.applicationProcess.length > 0
          ? normalized.applicationProcess
          : ["Visit your local Rythu Bharosa Kendra (RBK) or official portal."],
      officialSourceUrl: normalized.officialSourceUrl,
      applicationDeadline: normalized.applicationDeadline,
      evidenceExcerpt: normalized.evidenceExcerpt,
      schemeCodeHint: normalized.schemeCodeHint,
    };

    const validated = approveCandidateSchema.safeParse(candidateForValidation);
    if (!validated.success) {
      await client.query("ROLLBACK");
      const firstIssue = validated.error.issues[0];
      return NextResponse.json(
        {
          success: false,
          message:
            firstIssue?.message ??
            "Candidate is missing required fields for publication.",
          errors: validated.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 }
      );
    }

    const data = validated.data;
    const eligibilityPayload = {
      criteria: data.eligibilityCriteria,
      landholdingTypes: data.eligibleLandholdingTypes,
      crops: data.eligibleCrops,
      applicationDeadline: data.applicationDeadline ?? null,
      evidenceExcerpt: data.evidenceExcerpt ?? null,
      sourceCandidateId: row.id,
      lastChangeType: normalized.changeType,
    };

    let published: { id: string; scheme_code: string; name: string };
    const isUpdateType = normalized.changeType !== "new_scheme";

    if (isUpdateType && data.schemeCodeHint) {
      const existingScheme = await client.query<{
        id: string;
        scheme_code: string;
        name: string;
      }>(
        `UPDATE schemes
         SET description = $2,
             government_level = $3,
             category = $4,
             eligibility = $5::jsonb,
             requirements = $6,
             benefits = $7,
             application_process = $8,
             official_url = $9,
             verification_status = 'verified',
             last_verified_at = NOW(),
             updated_at = NOW()
         WHERE scheme_code = $1
         RETURNING id, scheme_code, name`,
        [
          data.schemeCodeHint,
          data.description,
          data.governmentLevel,
          data.category,
          JSON.stringify(eligibilityPayload),
          data.requiredDocuments,
          data.benefits,
          data.applicationProcess.join("\n"),
          data.officialSourceUrl,
        ]
      );

      if (existingScheme.rows.length > 0) {
        published = existingScheme.rows[0];
      } else {
        const schemeCode = await generateUniqueSchemeCode(
          client,
          data.schemeName,
          data.schemeCodeHint
        );
        const insertResult = await client.query<{
          id: string;
          scheme_code: string;
          name: string;
        }>(
          `INSERT INTO schemes (
            scheme_code, name, description, government_level, category,
            eligibility, requirements, benefits, application_process,
            official_url, verification_status, last_verified_at
          )
          VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9, $10, 'verified', NOW())
          RETURNING id, scheme_code, name`,
          [
            schemeCode,
            data.schemeName,
            data.description,
            data.governmentLevel,
            data.category,
            JSON.stringify(eligibilityPayload),
            data.requiredDocuments,
            data.benefits,
            data.applicationProcess.join("\n"),
            data.officialSourceUrl,
          ]
        );
        published = insertResult.rows[0];
      }
    } else {
      const schemeCode = await generateUniqueSchemeCode(
        client,
        data.schemeName,
        data.schemeCodeHint
      );

      const insertResult = await client.query<{
        id: string;
        scheme_code: string;
        name: string;
      }>(
        `INSERT INTO schemes (
          scheme_code, name, description, government_level, category,
          eligibility, requirements, benefits, application_process,
          official_url, verification_status, last_verified_at
        )
        VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9, $10, 'verified', NOW())
        RETURNING id, scheme_code, name`,
        [
          schemeCode,
          data.schemeName,
          data.description,
          data.governmentLevel,
          data.category,
          JSON.stringify(eligibilityPayload),
          data.requiredDocuments,
          data.benefits,
          data.applicationProcess.join("\n"),
          data.officialSourceUrl,
        ]
      );
      published = insertResult.rows[0];
    }
    const approvalMeta = {
      publishedSchemeId: published.id,
      publishedSchemeCode: published.scheme_code,
      reviewedAt: new Date().toISOString(),
    };

    await client.query(
      `UPDATE scheme_updates
       SET approval_status = 'approved',
           extracted_data = COALESCE(extracted_data, '{}'::jsonb) || $2::jsonb
       WHERE id = $1`,
      [row.id, JSON.stringify(approvalMeta)]
    );

    await client.query("COMMIT");

    let notificationSummary = null;
    try {
      notificationSummary = await dispatchDemoNotificationsForScheme(
        published.id
      );
    } catch {
      console.error("Post-approval demo notification dispatch failed.");
    }

    return NextResponse.json({
      success: true,
      message: "Candidate approved and published to the schemes catalogue.",
      publishedScheme: published,
      notificationSummary,
    });
  } catch (error: unknown) {
    await client.query("ROLLBACK").catch(() => undefined);
    const pgError = error as { code?: string };
    if (pgError?.code === "23505") {
      return NextResponse.json(
        {
          success: false,
          message: "A scheme with this scheme code already exists.",
        },
        { status: 409 }
      );
    }

    console.error("Failed to approve candidate.");
    return NextResponse.json(
      {
        success: false,
        message: "Failed to approve candidate. No changes were saved.",
      },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
