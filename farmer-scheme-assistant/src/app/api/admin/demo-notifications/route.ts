import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { db } from "@/lib/db";

interface DbDemoNotificationRow {
  id: string;
  run_id: string | null;
  discovery_id: string | null;
  farmer_id: string | null;
  farmer_name: string;
  mobile_number: string;
  scheme_name: string;
  message_content: string;
  notification_status: string;
  created_at: Date | string | null;
  registered_village: string | null;
  registered_district: string | null;
  registered_landholding: string | null;
  registered_land_area: string | number | null;
  registered_crops: string[] | null;
}

export async function GET() {
  const unauthorized = await requireAdminApiAuth();
  if (unauthorized) return unauthorized;

  try {
    const result = await db.query<DbDemoNotificationRow>(
      `SELECT
         dn.id,
         dn.run_id,
         dn.discovery_id,
         dn.farmer_id,
         dn.farmer_name,
         dn.mobile_number,
         dn.scheme_name,
         dn.message_content,
         dn.notification_status,
         dn.created_at,
         f.village AS registered_village,
         f.district AS registered_district,
         f.landholding_type AS registered_landholding,
         f.land_area AS registered_land_area,
         f.crops AS registered_crops
       FROM demo_notifications dn
       LEFT JOIN farmers f ON f.id = dn.farmer_id
       ORDER BY dn.created_at DESC NULLS LAST`
    );

    const notifications = result.rows.map((row) => ({
      id: row.id,
      runId: row.run_id ?? "unassigned",
      discoveryId: row.discovery_id,
      farmerId: row.farmer_id,
      farmerName: row.farmer_name,
      mobileNumber: row.mobile_number,
      schemeName: row.scheme_name,
      messageContent: row.message_content,
      notificationStatus: row.notification_status,
      createdAt: row.created_at ? new Date(row.created_at).toISOString() : null,
      registeredFarmer: row.farmer_id
        ? {
            village: row.registered_village,
            district: row.registered_district,
            landholdingType: row.registered_landholding,
            landArea:
              row.registered_land_area !== null
                ? Number(row.registered_land_area)
                : null,
            crops: row.registered_crops ?? [],
          }
        : null,
    }));

    const uniqueFarmerKeys = new Set(
      notifications.map((n) => n.farmerId ?? n.mobileNumber)
    );
    const runIds = Array.from(new Set(notifications.map((n) => n.runId)));

    return NextResponse.json({
      success: true,
      totalMessages: notifications.length,
      uniqueFarmersNotified: uniqueFarmerKeys.size,
      runIds,
      notifications,
    });
  } catch (error: unknown) {
    const pgError = error as { code?: string };
    if (pgError?.code === "42P01") {
      return NextResponse.json({
        success: true,
        totalMessages: 0,
        uniqueFarmersNotified: 0,
        runIds: [],
        notifications: [],
      });
    }
    console.error("Failed to fetch demo notifications.");
    return NextResponse.json(
      { success: false, message: "Failed to retrieve demo notifications." },
      { status: 500 }
    );
  }
}
