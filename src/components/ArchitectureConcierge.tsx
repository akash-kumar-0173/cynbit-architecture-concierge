"use client";

import { useEffect, useState } from "react";
import {
  Bot,
  CheckCircle2,
  Clock,
  Cpu,
  Send,
  Sparkles,
  Zap,
  ShieldCheck,
  Code2,
} from "lucide-react";
import {
  calculateEstimate,
  type ComplexityTier,
  type EstimateResult,
  type ServiceTrack,
} from "@/lib/estimator";

const TRACKS: { id: ServiceTrack; label: string; desc: string }[] = [
  {
    id: "ai-agents",
    label: "AI Agents & Automation",
    desc: "Autonomous workflows, RAG pipelines, or voice agents",
  },
  {
    id: "saas-platform",
    label: "SaaS Platform",
    desc: "Multi-tenant web app, billing, and role-based access",
  },
  {
    id: "web-mobile",
    label: "Web & Mobile App",
    desc: "High-speed Next.js storefront or React Native app",
  },
  {
    id: "cloud-infra",
    label: "Cloud & DevOps",
    desc: "Zero-downtime CI/CD, Kubernetes, and observability",
  },
];

const TIERS: { id: ComplexityTier; label: string; note: string }[] = [
  { id: "mvp", label: "MVP Launch", note: "Core features, fast validation" },
  { id: "growth", label: "Growth Scale", note: "Production-hardened + analytics" },
  { id: "enterprise", label: "Enterprise", note: "Custom SLAs, SSO & compliance" },
];

const INTEGRATIONS = [
  { id: "auth", label: "SSO / OAuth2" },
  { id: "payments", label: "Stripe / Cashfree" },
  { id: "crm", label: "CRM Sync" },
  { id: "llm-rag", label: "LLM + Vector RAG" },
  { id: "voice-agent", label: "AI Voice Agent" },
  { id: "analytics", label: "Telemetry & BI" },
];

interface ChatMsg {
  role: "user" | "assistant";
  text: string;
}

export function ArchitectureConcierge() {
  const [track, setTrack] = useState<ServiceTrack>("ai-agents");
  const [tier, setTier] = useState<ComplexityTier>("growth");
  const [integrations, setIntegrations] = useState<string[]>(["auth", "llm-rag"]);
  const [teamSpeed, setTeamSpeed] = useState<"standard" | "accelerated">("standard");
  const [currency, setCurrency] = useState<"USD" | "INR">("USD");

  const [estimate, setEstimate] = useState<EstimateResult>(() =>
    calculateEstimate({
      track: "ai-agents",
      tier: "growth",
      integrations: ["auth", "llm-rag"],
      teamSpeed: "standard",
    })
  );

  // Sync with backend API whenever inputs change
  useEffect(() => {
    let active = true;
    fetch("/api/estimate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ track, tier, integrations, teamSpeed }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: EstimateResult | null) => {
        if (active && data) setEstimate(data);
      })
      .catch(() => {
        // Fallback to local calculation if offline
      });
    return () => {
      active = false;
    };
  }, [track, tier, integrations, teamSpeed]);

  const toggleIntegration = (id: string) => {
    setIntegrations((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // AI Concierge chat state
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      text: "Hi! Describe what you're building or ask about stack, latency, or timeline—I'll tailor your Cynbit architecture blueprint.",
    },
  ]);

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || chatLoading) return;

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setChatInput("");
    setChatLoading(true);

    try {
      const res = await fetch("/api/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          context: { track, tier, integrations },
        }),
      });
      const data = await res.json();
      if (data.reply) {
        setMessages((prev) => [...prev, { role: "assistant", text: data.reply }]);
      }
      if (Array.isArray(data.suggestedIntegrations) && data.suggestedIntegrations.length > 0) {
        setIntegrations((prev) =>
          Array.from(new Set([...prev, ...data.suggestedIntegrations]))
        );
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Couldn't reach the concierge endpoint right now, but your live estimate on the right is up to date.",
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  // Lead capture state
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadCompany, setLeadCompany] = useState("");
  const [leadNotes, setLeadNotes] = useState("");
  const [leadStatus, setLeadStatus] = useState<{
    submitting: boolean;
    refId?: string;
    error?: string;
  }>({ submitting: false });

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadStatus({ submitting: true });

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: leadName,
          email: leadEmail,
          company: leadCompany,
          notes: leadNotes,
          estimateSummary: {
            track,
            tier,
            weeks: `${estimate.weeksMin}-${estimate.weeksMax} weeks`,
            budgetUsd: `$${estimate.budgetUsdMin.toLocaleString()} - $${estimate.budgetUsdMax.toLocaleString()}`,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLeadStatus({ submitting: false, error: data.error || "Submission failed" });
        return;
      }
      setLeadStatus({ submitting: false, refId: data.referenceId });
    } catch {
      setLeadStatus({ submitting: false, error: "Network error. Please try again." });
    }
  };

  const budgetDisplay =
    currency === "USD"
      ? `$${estimate.budgetUsdMin.toLocaleString()} – $${estimate.budgetUsdMax.toLocaleString()}`
      : `₹${(estimate.budgetInrMin / 100000).toFixed(1)}L – ₹${(
          estimate.budgetInrMax / 100000
        ).toFixed(1)}L`;

  return (
    <div className="space-y-12">
      {/* Main Interactive Workspace */}
      <section id="estimator" className="grid gap-8 lg:grid-cols-12">
        {/* Left: Controls */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-[#d9e6e5] bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0f2426]">1. Select Architecture Track</h2>
              <span className="rounded-full bg-[#eef6f5] px-3 py-1 text-xs font-semibold text-[#0d5c63]">
                Live Scope
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {TRACKS.map((item) => {
                const active = track === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTrack(item.id)}
                    className={`rounded-xl border p-4 text-left transition-all ${
                      active
                        ? "border-[#0d5c63] bg-[#eef6f5] ring-1 ring-[#0d5c63]"
                        : "border-[#d9e6e5] bg-white hover:border-[#0d5c63]/50"
                    }`}
                  >
                    <div className="font-semibold text-[#0f2426]">{item.label}</div>
                    <div className="mt-1 text-xs text-[#526769]">{item.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-[#d9e6e5] bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-[#0f2426]">2. Complexity & Delivery Speed</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {TIERS.map((item) => {
                const active = tier === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTier(item.id)}
                    className={`rounded-xl border p-3.5 text-left transition-all ${
                      active
                        ? "border-[#0d5c63] bg-[#eef6f5] ring-1 ring-[#0d5c63]"
                        : "border-[#d9e6e5] hover:border-[#0d5c63]/50"
                    }`}
                  >
                    <div className="text-sm font-semibold text-[#0f2426]">{item.label}</div>
                    <div className="mt-0.5 text-xs text-[#526769]">{item.note}</div>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#d9e6e5] pt-4">
              <div>
                <div className="text-sm font-semibold text-[#0f2426]">Delivery Cadence</div>
                <div className="text-xs text-[#526769]">
                  Accelerated adds a dedicated parallel squad (~28% faster)
                </div>
              </div>
              <div className="inline-flex rounded-lg border border-[#d9e6e5] bg-[#f7faf9] p-1">
                {(["standard", "accelerated"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setTeamSpeed(mode)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                      teamSpeed === mode
                        ? "bg-[#0d5c63] text-white"
                        : "text-[#526769] hover:text-[#0f2426]"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#d9e6e5] bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-lg font-bold text-[#0f2426]">3. Core Integrations</h2>
            <div className="flex flex-wrap gap-2.5">
              {INTEGRATIONS.map((item) => {
                const active = integrations.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleIntegration(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                      active
                        ? "border-[#0d5c63] bg-[#0d5c63] text-white"
                        : "border-[#d9e6e5] bg-[#f7faf9] text-[#0f2426] hover:border-[#0d5c63]"
                    }`}
                  >
                    {active && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Live Blueprint */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-[#0d5c63]/20 bg-[#0f2426] p-6 text-white shadow-md">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#7fd1c7]">
                <Cpu className="h-4 w-4" aria-hidden="true" />
                Generated Blueprint
              </span>
              <div className="inline-flex rounded-md bg-white/10 p-0.5 text-xs">
                {(["USD", "INR"] as const).map((curr) => (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => setCurrency(curr)}
                    className={`rounded px-2 py-0.5 font-semibold transition-colors ${
                      currency === curr ? "bg-[#0d5c63] text-white" : "text-white/70"
                    }`}
                  >
                    {curr}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 border-b border-white/10 pb-5">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-white/70">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Estimated Timeline
                </div>
                <div className="mt-1 text-2xl font-bold">
                  {estimate.weeksMin}–{estimate.weeksMax} wks
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs text-white/70">
                  <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                  Estimated Budget
                </div>
                <div className="mt-1 text-2xl font-bold text-[#7fd1c7]">{budgetDisplay}</div>
              </div>
            </div>

            {/* Recommended Stack */}
            <div className="mt-5 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/70">
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                Recommended Cynbit Stack
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  ...estimate.recommendedStack.frontend,
                  ...estimate.recommendedStack.backend,
                  ...estimate.recommendedStack.aiAndData,
                ].map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md bg-white/10 px-2.5 py-1 text-xs font-medium text-white/95"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Matched Case Study */}
            <div className="mt-5 rounded-xl bg-white/5 p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#7fd1c7]">
                  Similar Build: {estimate.matchedCaseStudy.client}
                </span>
                <span className="rounded bg-[#0d5c63] px-2 py-0.5 font-semibold text-white">
                  {estimate.matchedCaseStudy.outcome}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-white/80">
                {estimate.matchedCaseStudy.summary}
              </p>
            </div>

            {/* Phases */}
            <div className="mt-5 space-y-2.5">
              {estimate.phases.map((phase) => (
                <div
                  key={phase.title}
                  className="flex items-start justify-between gap-3 rounded-lg border border-white/10 px-3 py-2 text-xs"
                >
                  <div>
                    <div className="font-semibold text-white">{phase.title}</div>
                    <div className="text-white/70">{phase.deliverable}</div>
                  </div>
                  <span className="shrink-0 font-semibold text-[#7fd1c7]">{phase.weeks}</span>
                </div>
              ))}
            </div>
          </div>

          {/* AI Architecture Concierge */}
          <div
            id="concierge"
            className="rounded-2xl border border-[#d9e6e5] bg-white p-5 shadow-sm"
          >
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#eef6f5] text-[#0d5c63]">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-[#0f2426]">AI Architecture Concierge</h3>
                <p className="text-xs text-[#526769]">
                  Ask about stack trade-offs, latency, or integrations
                </p>
              </div>
            </div>

            <div className="mb-3 max-h-52 space-y-2.5 overflow-y-auto rounded-xl bg-[#f7faf9] p-3">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`rounded-lg px-3 py-2 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "ml-8 bg-[#0d5c63] text-white"
                      : "mr-6 border border-[#d9e6e5] bg-white text-[#0f2426]"
                  }`}
                >
                  {msg.text}
                </div>
              ))}
            </div>

            <form onSubmit={handleChatSubmit} className="flex gap-2">
              <label htmlFor="concierge-input" className="sr-only">
                Ask the AI Architecture Concierge
              </label>
              <input
                id="concierge-input"
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="e.g. Need a voice agent with CRM sync..."
                className="flex-1 rounded-xl border border-[#d9e6e5] bg-[#f7faf9] px-3.5 py-2 text-sm text-[#0f2426] placeholder:text-[#526769]/70 focus:border-[#0d5c63] focus:outline-none"
              />
              <button
                type="submit"
                disabled={chatLoading}
                className="inline-flex items-center justify-center rounded-xl bg-[#0d5c63] px-3.5 py-2 text-white transition-colors hover:bg-[#09464b] disabled:opacity-50"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Scoped Lead Capture */}
      <section
        id="brief-form"
        className="rounded-2xl border border-[#d9e6e5] bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef6f5] px-3 py-1 text-xs font-semibold text-[#0d5c63]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Zero-Friction Handoff
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#0f2426]">
              Send this blueprint to our architects
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#526769]">
              Your selected track, integrations, and timeline ({estimate.weeksMin}–
              {estimate.weeksMax} weeks) are attached automatically—no need to repeat yourself.
            </p>
            <div className="mt-5 flex items-center gap-2 text-xs font-medium text-[#526769]">
              <ShieldCheck className="h-4 w-4 text-[#0d5c63]" aria-hidden="true" />
              Response within 24 hours from Jaipur HQ
            </div>
          </div>

          <form onSubmit={handleLeadSubmit} className="space-y-4 lg:col-span-7">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="lead-name" className="mb-1 block text-xs font-semibold text-[#0f2426]">
                  Full Name *
                </label>
                <input
                  id="lead-name"
                  required
                  type="text"
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Akash Kumar"
                  className="w-full rounded-xl border border-[#d9e6e5] bg-[#f7faf9] px-3.5 py-2.5 text-sm focus:border-[#0d5c63] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="lead-email" className="mb-1 block text-xs font-semibold text-[#0f2426]">
                  Work Email *
                </label>
                <input
                  id="lead-email"
                  required
                  type="email"
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-xl border border-[#d9e6e5] bg-[#f7faf9] px-3.5 py-2.5 text-sm focus:border-[#0d5c63] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="lead-company" className="mb-1 block text-xs font-semibold text-[#0f2426]">
                  Company / Project
                </label>
                <input
                  id="lead-company"
                  type="text"
                  value={leadCompany}
                  onChange={(e) => setLeadCompany(e.target.value)}
                  placeholder="Acme Labs"
                  className="w-full rounded-xl border border-[#d9e6e5] bg-[#f7faf9] px-3.5 py-2.5 text-sm focus:border-[#0d5c63] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="lead-notes" className="mb-1 block text-xs font-semibold text-[#0f2426]">
                  Key Goal (Optional)
                </label>
                <input
                  id="lead-notes"
                  type="text"
                  value={leadNotes}
                  onChange={(e) => setLeadNotes(e.target.value)}
                  placeholder="Launch MVP before Q2"
                  className="w-full rounded-xl border border-[#d9e6e5] bg-[#f7faf9] px-3.5 py-2.5 text-sm focus:border-[#0d5c63] focus:outline-none"
                />
              </div>
            </div>

            {leadStatus.error && (
              <p className="text-xs font-medium text-red-600">{leadStatus.error}</p>
            )}

            {leadStatus.refId ? (
              <div className="rounded-xl border border-[#0d5c63]/30 bg-[#eef6f5] p-4 text-sm text-[#0f2426]">
                <strong>Brief received!</strong> Reference ID:{" "}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs font-bold text-[#0d5c63]">
                  {leadStatus.refId}
                </code>
              </div>
            ) : (
              <button
                type="submit"
                disabled={leadStatus.submitting}
                className="inline-flex items-center justify-center rounded-xl bg-[#0d5c63] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#09464b] disabled:opacity-50"
              >
                {leadStatus.submitting ? "Sending Blueprint..." : "Submit Scoped Brief"}
              </button>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
