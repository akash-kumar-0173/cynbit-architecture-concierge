import { NextResponse } from "next/server";

interface ConciergeRequest {
  message: string;
  context?: {
    track?: string;
    tier?: string;
    integrations?: string[];
  };
}

function buildFallbackReply(message: string, context?: ConciergeRequest["context"]) {
  const q = message.toLowerCase();
  const track = context?.track || "saas-platform";

  if (q.includes("voice") || q.includes("agent") || q.includes("ai") || q.includes("bot")) {
    return {
      reply:
        "For an AI agent or voice workflow, we recommend a decoupled architecture: Next.js for the operator console, a FastAPI or Node.js orchestration layer with tool-calling, and pgvector for retrieval. If you're handling live voice, WebRTC + streaming TTS keeps latency under 600ms.",
      suggestedIntegrations: ["llm-rag", "voice-agent", "analytics"],
    };
  }

  if (q.includes("price") || q.includes("cost") || q.includes("budget") || q.includes("timeline")) {
    return {
      reply: `Based on your current ${track} selection, most MVPs ship in 4–6 weeks. You can toggle the "Accelerated" delivery mode in the estimator to compress timelines by ~28% with a dedicated squad.`,
      suggestedIntegrations: [],
    };
  }

  if (q.includes("scale") || q.includes("security") || q.includes("enterprise") || q.includes("auth")) {
    return {
      reply:
        "For production scale, we pair role-based auth (SSO/OAuth) with rate-limited API routes, automated CI/CD, and OpenTelemetry tracing. That's the same pattern we used to scale Evento past 50k+ users.",
      suggestedIntegrations: ["auth", "analytics"],
    };
  }

  return {
    reply:
      "Got it. We can scope this as a phased build—starting with a clickable prototype and core API in Weeks 1–2, then layering in integrations and load testing. Try toggling the integrations on the left to see how they affect your timeline and stack.",
    suggestedIntegrations: ["auth", "payments"],
  };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ConciergeRequest;
    const message = (body.message || "").trim();

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const fallback = buildFallbackReply(message, body.context);
    return NextResponse.json(fallback);
  } catch {
    return NextResponse.json({ error: "Failed to process message" }, { status: 500 });
  }
}
