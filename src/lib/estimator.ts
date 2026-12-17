export type ServiceTrack = "ai-agents" | "saas-platform" | "web-mobile" | "cloud-infra";
export type ComplexityTier = "mvp" | "growth" | "enterprise";

export interface EstimateInput {
  track: ServiceTrack;
  tier: ComplexityTier;
  integrations: string[];
  teamSpeed: "standard" | "accelerated";
}

export interface EstimateResult {
  weeksMin: number;
  weeksMax: number;
  budgetUsdMin: number;
  budgetUsdMax: number;
  budgetInrMin: number;
  budgetInrMax: number;
  recommendedStack: {
    frontend: string[];
    backend: string[];
    aiAndData: string[];
    infra: string[];
  };
  matchedCaseStudy: {
    client: string;
    outcome: string;
    summary: string;
  };
  phases: {
    title: string;
    weeks: string;
    deliverable: string;
  }[];
}

const TRACK_BASE: Record<
  ServiceTrack,
  {
    weeks: number;
    usd: number;
    stack: EstimateResult["recommendedStack"];
    caseStudy: EstimateResult["matchedCaseStudy"];
  }
> = {
  "ai-agents": {
    weeks: 4,
    usd: 4500,
    stack: {
      frontend: ["Next.js 15", "React", "Tailwind CSS"],
      backend: ["Node.js", "FastAPI", "WebSockets"],
      aiAndData: ["OpenAI / Gemini", "LangGraph", "pgvector"],
      infra: ["Vercel", "Docker", "Redis"],
    },
    caseStudy: {
      client: "Cynbit Studio & Voice Ops",
      outcome: "95% workflow automation",
      summary: "Autonomous multi-step agents with human-in-the-loop escalation and real-time telemetry.",
    },
  },
  "saas-platform": {
    weeks: 6,
    usd: 6500,
    stack: {
      frontend: ["Next.js 15", "TypeScript", "Tailwind CSS"],
      backend: ["Node.js", "tRPC / REST", "PostgreSQL"],
      aiAndData: ["Prisma / Drizzle", "Embedding Search"],
      infra: ["AWS / Vercel", "Stripe / Cashfree", "GitHub Actions"],
    },
    caseStudy: {
      client: "Evento",
      outcome: "50k+ active users",
      summary: "Multi-tenant SaaS architecture built for high concurrency, role-based access, and billing.",
    },
  },
  "web-mobile": {
    weeks: 5,
    usd: 5000,
    stack: {
      frontend: ["Next.js", "React Native", "Tailwind CSS"],
      backend: ["Node.js", "GraphQL / REST", "PostgreSQL"],
      aiAndData: ["Algolia / Typesense", "Analytics SDK"],
      infra: ["Vercel", "Expo EAS", "Cloudflare"],
    },
    caseStudy: {
      client: "Marketing Addict",
      outcome: "+40% conversion growth",
      summary: "High-speed web and mobile storefront with sub-second page loads and streamlined checkout.",
    },
  },
  "cloud-infra": {
    weeks: 4,
    usd: 4000,
    stack: {
      frontend: ["Internal Ops Dashboard", "Next.js"],
      backend: ["Go / Node.js", "gRPC", "PostgreSQL"],
      aiAndData: ["Prometheus", "Grafana", "OpenTelemetry"],
      infra: ["AWS / GCP", "Terraform", "Kubernetes"],
    },
    caseStudy: {
      client: "Pragya Healths",
      outcome: "99.98% uptime SLA",
      summary: "Zero-downtime CI/CD pipelines, automated scaling, and strict compliance observability.",
    },
  },
};

const TIER_MULTIPLIER: Record<ComplexityTier, number> = {
  mvp: 1,
  growth: 1.65,
  enterprise: 2.5,
};

const INTEGRATION_COSTS: Record<string, { weeks: number; usd: number }> = {
  auth: { weeks: 0.5, usd: 400 },
  payments: { weeks: 1, usd: 800 },
  crm: { weeks: 1, usd: 750 },
  "llm-rag": { weeks: 1.5, usd: 1400 },
  "voice-agent": { weeks: 2, usd: 1800 },
  analytics: { weeks: 0.5, usd: 500 },
};

export function calculateEstimate(input: EstimateInput): EstimateResult {
  const base = TRACK_BASE[input.track];
  const tierMult = TIER_MULTIPLIER[input.tier];

  let extraWeeks = 0;
  let extraUsd = 0;

  for (const item of input.integrations) {
    const cost = INTEGRATION_COSTS[item];
    if (cost) {
      extraWeeks += cost.weeks;
      extraUsd += cost.usd;
    }
  }

  let totalWeeks = base.weeks * tierMult + extraWeeks;
  let totalUsd = base.usd * tierMult + extraUsd;

  if (input.teamSpeed === "accelerated") {
    totalWeeks = Math.max(2, totalWeeks * 0.72);
    totalUsd = totalUsd * 1.2;
  }

  const weeksMin = Math.max(2, Math.floor(totalWeeks));
  const weeksMax = Math.ceil(totalWeeks * 1.25);

  const budgetUsdMin = Math.round((totalUsd * 0.9) / 100) * 100;
  const budgetUsdMax = Math.round((totalUsd * 1.15) / 100) * 100;

  const usdToInr = 84;
  const budgetInrMin = Math.round((budgetUsdMin * usdToInr) / 1000) * 1000;
  const budgetInrMax = Math.round((budgetUsdMax * usdToInr) / 1000) * 1000;

  const phase1End = Math.max(1, Math.round(weeksMin * 0.25));
  const phase2End = Math.max(phase1End + 1, Math.round(weeksMin * 0.75));

  return {
    weeksMin,
    weeksMax,
    budgetUsdMin,
    budgetUsdMax,
    budgetInrMin,
    budgetInrMax,
    recommendedStack: base.stack,
    matchedCaseStudy: base.caseStudy,
    phases: [
      {
        title: "Architecture & Prototyping",
        weeks: `Week 1–${phase1End}`,
        deliverable: "System design, DB schema, and clickable UI prototype",
      },
      {
        title: "Core Engineering & Integrations",
        weeks: `Week ${phase1End + 1}–${phase2End}`,
        deliverable: "API endpoints, AI/agent pipelines, and third-party hooks",
      },
      {
        title: "QA, Load Testing & Launch",
        weeks: `Week ${phase2End + 1}–${weeksMax}`,
        deliverable: "Security audit, CI/CD deployment, and team handoff",
      },
    ],
  };
}
