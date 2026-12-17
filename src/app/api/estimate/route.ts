import { NextResponse } from "next/server";
import { calculateEstimate, type EstimateInput } from "@/lib/estimator";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<EstimateInput>;

    if (!body.track || !body.tier) {
      return NextResponse.json(
        { error: "Missing required fields: track and tier" },
        { status: 400 }
      );
    }

    const result = calculateEstimate({
      track: body.track,
      tier: body.tier,
      integrations: Array.isArray(body.integrations) ? body.integrations : [],
      teamSpeed: body.teamSpeed === "accelerated" ? "accelerated" : "standard",
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload" },
      { status: 400 }
    );
  }
}
