import { NextResponse } from "next/server";
import { getVerifiedSchemeByIdOrCode } from "@/lib/schemes-db";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  if (!id || !id.trim()) {
    return NextResponse.json(
      { success: false, message: "Scheme identifier is required." },
      { status: 400 }
    );
  }

  try {
    const scheme = await getVerifiedSchemeByIdOrCode(id.trim());
    if (!scheme) {
      return NextResponse.json(
        { success: false, message: "Scheme not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      scheme,
    });
  } catch {
    console.error("Failed to fetch scheme by id.");
    return NextResponse.json(
      { success: false, message: "Failed to retrieve scheme." },
      { status: 500 }
    );
  }
}
