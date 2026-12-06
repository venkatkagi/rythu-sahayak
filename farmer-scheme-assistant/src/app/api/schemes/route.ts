import { NextResponse } from "next/server";
import { isAuthorizedInternalRequest } from "@/lib/auth";
import { db } from "@/lib/db";
import { dispatchDemoNotificationsForScheme } from "@/lib/notifications";
import { mapDbRowToScheme, queryVerifiedSchemes } from "@/lib/schemes-db";
import { createSchemeSchema, GOVERNMENT_LEVELS } from "@/lib/validators";
import type { GovernmentLevel } from "@/types/rythu";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? searchParams.get("query") ?? "";
  const rawLevel = searchParams.get("governmentLevel") ?? "All";
  const category = searchParams.get("category") ?? "All";
  const featuredOnly = searchParams.get("featured") === "true";

  const rawPage = Number(searchParams.get("page") ?? "1");
  const rawLimit = Number(searchParams.get("limit") ?? "20");

  const governmentLevel: GovernmentLevel | "All" = (
    GOVERNMENT_LEVELS as readonly string[]
  ).includes(rawLevel)
    ? (rawLevel as GovernmentLevel)
    : "All";

  try {
    const result = await queryVerifiedSchemes({
      query,
      governmentLevel,
      category,
      featuredOnly,
      page: rawPage,
      limit: rawLimit,
    });

    return NextResponse.json({
      success: true,
      schemes: result.schemes,
      categories: result.categories,
      pagination: result.pagination,
    });
  } catch {
    console.error("Failed to fetch schemes.");
    return NextResponse.json(
      { success: false, message: "Failed to retrieve schemes." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!isAuthorizedInternalRequest(request)) {
    return NextResponse.json(
      { success: false, message: "Unauthorized." },
      { status: 401 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = createSchemeSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        success: false,
        message: firstIssue?.message ?? "Validation failed.",
        errors: parsed.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  try {
    const existing = await db.query(
      "SELECT id FROM schemes WHERE scheme_code = $1 LIMIT 1",
      [data.scheme_code]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: "A scheme with this scheme_code already exists.",
        },
        { status: 409 }
      );
    }

    const insertResult = await db.query(
      `INSERT INTO schemes (
        scheme_code,
        name,
        description,
        government_level,
        category,
        eligibility,
        requirements,
        benefits,
        application_process,
        official_url,
        verification_status,
        last_verified_at
      )
      VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9, $10, $11, $12)
      RETURNING id, scheme_code, name, description, government_level, category,
                eligibility, requirements, benefits, application_process,
                official_url, verification_status, last_verified_at`,
      [
        data.scheme_code,
        data.name,
        data.description,
        data.government_level,
        data.category,
        JSON.stringify(data.eligibility),
        data.requirements,
        data.benefits,
        data.application_process,
        data.official_url,
        data.verification_status,
        data.last_verified_at ?? null,
      ]
    );

    const createdScheme = mapDbRowToScheme(insertResult.rows[0]);

    let notificationSummary = null;
    if (createdScheme.verificationStatus === "verified" && createdScheme.uuid) {
      try {
        notificationSummary = await dispatchDemoNotificationsForScheme(
          createdScheme.uuid
        );
      } catch {
        console.error("Post-creation demo notification dispatch failed.");
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: "Scheme created successfully.",
        scheme: createdScheme,
        notificationSummary,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const pgError = error as { code?: string };
    if (pgError?.code === "23505") {
      return NextResponse.json(
        {
          success: false,
          message: "A scheme with this scheme_code already exists.",
        },
        { status: 409 }
      );
    }

    console.error("Failed to create scheme.");
    return NextResponse.json(
      { success: false, message: "Failed to create scheme." },
      { status: 500 }
    );
  }
}
