import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import {
  normalizeCandidateRow,
  type DbSchemeUpdateRow,
} from "@/lib/admin-candidates";
import { db } from "@/lib/db";
import { uuidSchema } from "@/lib/validators";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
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

  try {
    const result = await db.query<DbSchemeUpdateRow>(
      `SELECT id, scheme_name, source_url, update_type, extracted_data, approval_status, discovered_at
       FROM scheme_updates
       WHERE id = $1 AND update_type = 'ai_candidate'
       LIMIT 1`,
      [parsedId.data]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Candidate not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      candidate: normalizeCandidateRow(result.rows[0]),
    });
  } catch {
    console.error("Failed to fetch candidate details.");
    return NextResponse.json(
      { success: false, message: "Failed to retrieve candidate details." },
      { status: 500 }
    );
  }
}
