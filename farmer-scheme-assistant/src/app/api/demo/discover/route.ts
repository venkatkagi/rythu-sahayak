import { NextResponse } from "next/server";
import { isAuthorizedInternalRequest } from "@/lib/auth";
import {
  demoDiscoverPayloadSchema,
  executeDemoDiscoveryRun,
  isDemoModeEnabled,
} from "@/lib/demo-mode";

export async function POST(request: Request) {
  if (!isAuthorizedInternalRequest(request)) {
    return NextResponse.json(
      { success: false, message: "Unauthorized." },
      { status: 401 }
    );
  }

  if (!isDemoModeEnabled()) {
    return NextResponse.json(
      {
        success: false,
        message: "DEMO_MODE is disabled. Set DEMO_MODE=true to use demo discovery.",
      },
      { status: 403 }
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

  const parsed = demoDiscoverPayloadSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message:
          parsed.error.issues[0]?.message ?? "Invalid demo discovery payload.",
      },
      { status: 400 }
    );
  }

  try {
    const result = await executeDemoDiscoveryRun(
      parsed.data.sources_processed,
      parsed.data.schemes
    );

    return NextResponse.json({
      success: true,
      demoMode: true,
      result,
    });
  } catch {
    console.error("Demo discovery run failed.");
    return NextResponse.json(
      { success: false, message: "Failed to process demo discovery run." },
      { status: 500 }
    );
  }
}
