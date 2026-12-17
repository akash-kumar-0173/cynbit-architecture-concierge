import { NextResponse } from "next/server";

interface LeadPayload {
  name: string;
  email: string;
  company?: string;
  notes?: string;
  estimateSummary?: {
    track: string;
    tier: string;
    weeks: string;
    budgetUsd: string;
  };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<LeadPayload>;

    if (!body.name?.trim() || !body.email?.trim()) {
      return NextResponse.json(
        { error: "Name and work email are required." },
        { status: 400 }
      );
    }

    const referenceId = `CYN-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    return NextResponse.json({
      ok: true,
      referenceId,
      message: "Project brief received. An architect will follow up within 24 hours.",
    });
  } catch {
    return NextResponse.json({ error: "Invalid submission" }, { status: 400 });
  }
}
