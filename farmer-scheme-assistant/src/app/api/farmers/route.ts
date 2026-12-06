import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createFarmerSchema } from "@/lib/validators";

function formatFarmerPublicRow(row: {
  id: string;
  full_name: string;
  village: string;
  district: string;
  landholding_type: string;
  land_area: string | number | null;
  crops: string[] | null;
  created_at: Date | string;
}) {
  return {
    id: row.id,
    full_name: row.full_name,
    village: row.village,
    district: row.district,
    landholding_type: row.landholding_type,
    land_area: row.land_area !== null ? Number(row.land_area) : null,
    crops: row.crops ?? [],
    created_at: row.created_at,
  };
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = createFarmerSchema.safeParse(rawBody);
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
      "SELECT id FROM farmers WHERE mobile_number = $1 LIMIT 1",
      [data.mobile_number]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: "A farmer with this mobile number is already registered.",
        },
        { status: 409 }
      );
    }

    const insertResult = await db.query(
      `INSERT INTO farmers (
        full_name,
        mobile_number,
        village,
        district,
        landholding_type,
        land_area,
        crops
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, full_name, village, district, landholding_type, land_area, crops, created_at`,
      [
        data.full_name,
        data.mobile_number,
        data.village,
        data.district,
        data.landholding_type,
        data.land_area,
        data.crops,
      ]
    );

    return NextResponse.json(
      {
        success: true,
        message: "Farmer registered successfully.",
        farmer: formatFarmerPublicRow(insertResult.rows[0]),
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const pgError = error as { code?: string };
    if (pgError?.code === "23505") {
      return NextResponse.json(
        {
          success: false,
          message: "A farmer with this mobile number is already registered.",
        },
        { status: 409 }
      );
    }

    console.error("Failed to register farmer.");
    return NextResponse.json(
      {
        success: false,
        message: "Unable to complete registration right now. Please try again.",
      },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawPage = Number(searchParams.get("page") ?? "1");
  const rawLimit = Number(searchParams.get("limit") ?? "20");

  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1
      ? Math.min(Math.floor(rawLimit), 50)
      : 20;
  const offset = (page - 1) * limit;

  try {
    const [countResult, listResult] = await Promise.all([
      db.query<{ total: number }>("SELECT COUNT(*)::int AS total FROM farmers"),
      db.query(
        `SELECT id, full_name, village, district, landholding_type, land_area, crops, created_at
         FROM farmers
         ORDER BY created_at DESC
         LIMIT $1 OFFSET $2`,
        [limit, offset]
      ),
    ]);

    const total = countResult.rows[0]?.total ?? 0;

    return NextResponse.json({
      success: true,
      farmers: listResult.rows.map(formatFarmerPublicRow),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch {
    console.error("Failed to fetch farmers.");
    return NextResponse.json(
      { success: false, message: "Failed to retrieve farmers." },
      { status: 500 }
    );
  }
}
