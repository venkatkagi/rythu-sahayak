import { NextResponse } from "next/server";
import { z } from "zod";
import { isAuthorizedInternalRequest } from "@/lib/auth";
import { dispatchDemoNotificationsForScheme } from "@/lib/notifications";

const dispatchSchema = z.object({
  schemeId: z.string().trim().min(1, "schemeId (UUID or scheme_code) is required."),
});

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

  const parsed = dispatchSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message: parsed.error.issues[0]?.message ?? "Invalid dispatch payload.",
      },
      { status: 400 }
    );
  }

  try {
    const summary = await dispatchDemoNotificationsForScheme(
      parsed.data.schemeId
    );

    if (!summary.found) {
      return NextResponse.json(
        {
          success: false,
          message: "Verified scheme not found. Unverified schemes cannot trigger notifications.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      mode: "demo",
      summary,
    });
  } catch {
    console.error("Failed to dispatch demo notifications.");
    return NextResponse.json(
      { success: false, message: "Failed to dispatch demo notifications." },
      { status: 500 }
    );
  }
}
