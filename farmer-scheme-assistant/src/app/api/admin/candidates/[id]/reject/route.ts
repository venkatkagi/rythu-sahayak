import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import {
  rejectCandidateSchema,
  type DbSchemeUpdateRow,
} from "@/lib/admin-candidates";
import { db } from "@/lib/db";
import { uuidSchema } from "@/lib/validators";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: RouteContext) {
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

  let rawBody: unknown = {};
  try {
    const text = await request.text();
    if (text.trim()) {
      rawBody = JSON.parse(text);
    }
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsedBody = rejectCandidateSchema.safeParse(rawBody);
  if (!parsedBody.success) {
    return NextResponse.json(
      {
        success: false,
        message:
          parsedBody.error.issues[0]?.message ?? "Invalid rejection payload.",
      },
      { status: 400 }
    );
  }

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const lockedResult = await client.query<DbSchemeUpdateRow>(
      `SELECT id, update_type, approval_status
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
          message: "Only AI-discovered candidates (ai_candidate) can be rejected here.",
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

    const rejectionMeta = {
      rejectionReason: parsedBody.data.rejectionReason || null,
      reviewedAt: new Date().toISOString(),
    };

    await client.query(
      `UPDATE scheme_updates
       SET approval_status = 'rejected',
           extracted_data = COALESCE(extracted_data, '{}'::jsonb) || $2::jsonb
       WHERE id = $1`,
      [row.id, JSON.stringify(rejectionMeta)]
    );

    await client.query("COMMIT");

    return NextResponse.json({
      success: true,
      message: "Candidate rejected and archived.",
    });
  } catch {
    await client.query("ROLLBACK").catch(() => undefined);
    console.error("Failed to reject candidate.");
    return NextResponse.json(
      { success: false, message: "Failed to reject candidate." },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
