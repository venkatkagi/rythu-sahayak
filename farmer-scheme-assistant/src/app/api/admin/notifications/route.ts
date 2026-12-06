import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export async function GET() {
  const unauthorized = await requireAdminApiAuth();
  if (unauthorized) return unauthorized;

  try {
    const [statsResult, listResult] = await Promise.all([
      db.query<{
        total_notifications: number;
        sent_demo_count: number;
        failed_count: number;
      }>(
        `SELECT
           COUNT(*)::int AS total_notifications,
           COUNT(*) FILTER (WHERE notification_status = 'sent_demo')::int AS sent_demo_count,
           COUNT(*) FILTER (WHERE notification_status = 'failed')::int AS failed_count
         FROM notifications`
      ),
      db.query<{
        id: string;
        farmer_name: string;
        scheme_name: string;
        mobile_number: string;
        message_content: string;
        notification_status: string;
        created_at: Date | string | null;
        sent_at: Date | string | null;
      }>(
        `SELECT
           n.id,
           f.full_name AS farmer_name,
           s.name AS scheme_name,
           n.mobile_number,
           n.message_content,
           n.notification_status,
           n.created_at,
           n.sent_at
         FROM notifications n
         JOIN farmers f ON f.id = n.farmer_id
         JOIN schemes s ON s.id = n.scheme_id
         ORDER BY n.created_at DESC NULLS LAST
         LIMIT 50`
      ),
    ]);

    const row = statsResult.rows[0];

    return NextResponse.json({
      success: true,
      stats: {
        totalNotifications: row?.total_notifications ?? 0,
        sentDemo: row?.sent_demo_count ?? 0,
        failed: row?.failed_count ?? 0,
      },
      notifications: listResult.rows.map((item) => ({
        id: item.id,
        farmerName: item.farmer_name,
        schemeName: item.scheme_name,
        mobileNumber: item.mobile_number,
        messageContent: item.message_content,
        notificationStatus: item.notification_status,
        createdAt: item.created_at
          ? new Date(item.created_at).toISOString()
          : null,
        sentAt: item.sent_at ? new Date(item.sent_at).toISOString() : null,
      })),
    });
  } catch {
    console.error("Failed to fetch admin notifications.");
    return NextResponse.json(
      { success: false, message: "Failed to retrieve notifications." },
      { status: 500 }
    );
  }
}
