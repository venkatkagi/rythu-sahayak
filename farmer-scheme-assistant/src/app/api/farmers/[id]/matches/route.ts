import { NextResponse } from "next/server";
import {
  findPreliminaryMatchesForFarmer,
  PRELIMINARY_MATCH_DISCLAIMER,
} from "@/lib/matching";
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
    const result = await findPreliminaryMatchesForFarmer(parsedId.data, {
      persist: true,
    });

    if (!result.found) {
      return NextResponse.json(
        { success: false, message: "Farmer not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      preliminary: true,
      disclaimer: PRELIMINARY_MATCH_DISCLAIMER,
      matches: result.matches,
    });
  } catch {
    console.error("Failed to compute preliminary scheme matches.");
    return NextResponse.json(
      { success: false, message: "Failed to evaluate preliminary matches." },
      { status: 500 }
    );
  }
}
