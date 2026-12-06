import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import {
  findPreliminaryMatchesForFarmer,
  PRELIMINARY_MATCH_DISCLAIMER,
} from "@/lib/matching";
import { uuidSchema } from "@/lib/validators";
import type { LandholdingType } from "@/types/rythu";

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
      { success: false, message: "Invalid farmer ID format." },
      { status: 400 }
    );
  }

  try {
    const farmerResult = await db.query<{
      id: string;
      full_name: string;
      mobile_number: string;
      village: string;
      district: string;
      landholding_type: LandholdingType;
      land_area: string | number | null;
      crops: string[] | null;
      created_at: Date | string;
    }>(
      `SELECT id, full_name, mobile_number, village, district,
              landholding_type, land_area, crops, created_at
       FROM farmers
       WHERE id = $1
       LIMIT 1`,
      [parsedId.data]
    );

    if (farmerResult.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Farmer not found." },
        { status: 404 }
      );
    }

    const row = farmerResult.rows[0];

    // Compute preliminary matches without persisting or triggering notifications
    const [matchResult, notificationsResult] = await Promise.all([
      findPreliminaryMatchesForFarmer(row.id, { persist: false }),
      db.query<{
        id: string;
        scheme_id: string;
        scheme_name: string;
        mobile_number: string;
        message_content: string;
        notification_status: string;
        created_at: Date | string | null;
        sent_at: Date | string | null;
      }>(
        `SELECT
           n.id,
           n.scheme_id,
           s.name AS scheme_name,
           n.mobile_number,
           n.message_content,
           n.notification_status,
           n.created_at,
           n.sent_at
         FROM notifications n
         JOIN schemes s ON s.id = n.scheme_id
         WHERE n.farmer_id = $1
         ORDER BY n.created_at DESC NULLS LAST`,
        [row.id]
      ),
    ]);

    return NextResponse.json({
      success: true,
      farmer: {
        id: row.id,
        fullName: row.full_name,
        mobileNumber: row.mobile_number,
        village: row.village,
        district: row.district,
        landholdingType: row.landholding_type,
        landArea: row.land_area !== null ? Number(row.land_area) : null,
        crops: row.crops ?? [],
        createdAt: new Date(row.created_at).toISOString(),
      },
      preliminaryDisclaimer: PRELIMINARY_MATCH_DISCLAIMER,
      matches: matchResult.matches,
      notifications: notificationsResult.rows.map((n) => ({
        id: n.id,
        schemeId: n.scheme_id,
        schemeName: n.scheme_name,
        mobileNumber: n.mobile_number,
        messageContent: n.message_content,
        notificationStatus: n.notification_status,
        createdAt: n.created_at ? new Date(n.created_at).toISOString() : null,
        sentAt: n.sent_at ? new Date(n.sent_at).toISOString() : null,
      })),
    });
  } catch {
    console.error("Failed to fetch admin farmer details.");
    return NextResponse.json(
      { success: false, message: "Failed to retrieve farmer details." },
      { status: 500 }
    );
  }
}
