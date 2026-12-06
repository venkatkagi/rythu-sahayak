import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { uuidSchema } from "@/lib/validators";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const parsedId = uuidSchema.safeParse(id);

  if (!parsedId.success) {
    return NextResponse.json(
      { success: false, message: "Invalid farmer ID format." },
      { status: 400 }
    );
  }

  try {
    const result = await db.query(
      `SELECT id, full_name, village, district, landholding_type, land_area, crops, created_at
       FROM farmers
       WHERE id = $1
       LIMIT 1`,
      [parsedId.data]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Farmer not found." },
        { status: 404 }
      );
    }

    const row = result.rows[0];
    return NextResponse.json({
      success: true,
      farmer: {
        id: row.id,
        full_name: row.full_name,
        village: row.village,
        district: row.district,
        landholding_type: row.landholding_type,
        land_area: row.land_area !== null ? Number(row.land_area) : null,
        crops: row.crops ?? [],
        created_at: row.created_at,
      },
    });
  } catch {
    console.error("Failed to fetch farmer by id.");
    return NextResponse.json(
      { success: false, message: "Failed to retrieve farmer." },
      { status: 500 }
    );
  }
}
