import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createSignedAdminToken,
  getAdminCookieOptions,
  isServerAdminAuthenticated,
  verifyAdminAccessKey,
} from "@/lib/admin-auth";

const loginSchema = z.object({
  accessKey: z.string().min(1, "Admin access key is required."),
});

export async function GET() {
  const authenticated = await isServerAdminAuthenticated();
  return NextResponse.json({ success: true, authenticated });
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

  const parsed = loginSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message: parsed.error.issues[0]?.message ?? "Access key is required.",
      },
      { status: 400 }
    );
  }

  if (!verifyAdminAccessKey(parsed.data.accessKey)) {
    return NextResponse.json(
      { success: false, message: "Invalid admin access key." },
      { status: 401 }
    );
  }

  const token = createSignedAdminToken();
  if (!token) {
    return NextResponse.json(
      {
        success: false,
        message: "Admin authentication is not configured on the server.",
      },
      { status: 500 }
    );
  }

  const response = NextResponse.json({
    success: true,
    authenticated: true,
    message: "Admin session started.",
  });

  response.cookies.set({
    ...getAdminCookieOptions(),
    value: token,
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({
    success: true,
    authenticated: false,
    message: "Admin session ended.",
  });

  response.cookies.set({
    ...getAdminCookieOptions(0),
    value: "",
  });

  return response;
}
