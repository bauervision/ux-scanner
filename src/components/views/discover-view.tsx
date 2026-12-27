"use client";

import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  ExternalLink,
  FlaskConical,
  Globe,
  Loader2,
  Radar,
  SkipForward,
  Sparkles,
} from "lucide-react";
import type {
  PortfolioApp,
  ProviderStatus,
  ResearchCycle,
  ResearchFocus,
  UxPattern,
} from "@/lib/domain/types";
import { MaturityBadge, StatusBadge } from "@/components/ui/badges";

interface DiscoverViewProps {
  cycles: ResearchCycle[];
  patterns: UxPattern[];
  apps: PortfolioApp[];
  providerStatus: ProviderStatus;
  onRunScan: (payload: {
    topic: string;
    focus: ResearchFocus;
    targetAppId?: string;
  }) => Promise<string | null>;
  onOpenPattern: (patternId: string) => void;
  onSpinSandboxFromPattern: (patternId: string) => Promise<void>;
  spinningPatternId: string | null;
}

const STARTER_TOPICS = [
  "AI-native copilot trust & diff review UX 2026",
  "Zero-friction onboarding for power desktop apps",
  "Dense data tables with inline filtering & keyboard triage",
  "Micro-interactions and optimistic state feedback best practices",
];

export function DiscoverView({
  cycles,
  patterns,
  apps,
  providerStatus,
  onRunScan,
  onOpenPattern,
  onSpinSandboxFromPattern,
  spinningPatternId,
}: DiscoverViewProps) {
  const [topic, setTopic] = useState("");
  const [focus, setFocus] = useState<ResearchFocus>("both");
  const [targetAppId, setTargetAppId] = useState<string>("");
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCycleId, setSelectedCycleId] = useState<string>(cycles[0]?.id ?? "");

  const activeCycle = cycles.find((c) => c.id === selectedCycleId) ?? cycles[0];
  const cyclePatterns = activeCycle
    ? activeCycle.discoveredPatternIds
        .map((id) => patterns.find((p) => p.id === id))
        .filter((p): p is UxPattern => Boolean(p))
    : [];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!topic.trim() || scanning) return;
    setError(null);
    setScanning(true);
    try {
      const newCycleId = await onRunScan({
        topic: topic.trim(),
        focus,
        targetAppId: targetAppId || undefined,
      });
      if (newCycleId) {
        setSelectedCycleId(newCycleId);
        setTopic("");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run UX scan.");
    } finally {
      setScanning(false);
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 p-4">
      {/* Scanner Launcher */}
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className={`rounded-xl border border-border bg-surface p-3.5 transition ${scanning ? "scan-active" : ""}`}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[260px] flex-1">
            <Radar className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-accent" />
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Scan emerging & battle-tested UX principles (e.g. 'multi-step wizard vs single-page progressive forms')..."
              className="w-full rounded-lg border border-border bg-surface-2 py-2 pr-3 pl-9 text-sm text-text placeholder:text-faint focus:border-accent focus:outline-none"
            />
          </div>

          <div
            className="inline-flex rounded-lg border border-border bg-surface-2 p-0.5 text-xs"
            role="group"
            aria-label="Research focus"
          >
            {(
              [
                ["both", "Emerging + Proven"],
                ["emerging", "Emerging"],
                ["battle-tested", "Battle-Tested"],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setFocus(val)}
                className={`rounded-md px-2.5 py-1.5 font-medium transition ${
                  focus === val ? "bg-accent-soft text-accent" : "text-muted hover:text-text"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <select
            aria-label="Target portfolio app"
            value={targetAppId}
            onChange={(e) => setTargetAppId(e.target.value)}
            className="rounded-lg border border-border bg-surface-2 px-2.5 py-2 text-xs text-text focus:border-accent focus:outline-none"
          >
            <option value="">All Apps (General)</option>
            {apps.map((app) => (
              <option key={app.id} value={app.id}>
                For: {app.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={scanning || topic.trim().length < 3}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink transition hover:bg-accent-strong disabled:opacity-50"
          >
            {scanning ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Scanning UX...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>Run UX Scan</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-faint">Try:</span>
            {STARTER_TOPICS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setTopic(preset)}
                className="rounded-full border border-border bg-surface-2 px-2.5 py-0.5 text-[11px] text-muted transition hover:border-border-strong hover:text-text"
              >
                {preset}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-muted">
            <Globe className="h-3 w-3 text-accent" />
            {providerStatus.geminiConfigured ? (
              <span>
                Live Web Grounding ({providerStatus.geminiModel}
                {providerStatus.tavilyConfigured ? " + Tavily" : ""})
              </span>
            ) : (
              <span className="text-warning">
                Offline demo mode — add GEMINI_API_KEY in Settings for live web scans
              </span>
            )}
          </div>
        </div>

        {error && (
          <div className="mt-2 rounded-lg border border-danger/40 bg-danger-soft px-3 py-2 text-xs text-danger">
            {error}
          </div>
        )}
      </form>

      {/* Split Workspace: Cycles History (Left) + Inspectable Trace & Discoveries (Right) */}
      <div className="grid min-h-0 flex-1 grid-cols-12 gap-3">
        {/* Left: Research Cycles */}
        <section className="col-span-4 flex min-h-0 flex-col rounded-xl border border-border bg-surface">
          <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
            <div className="text-xs font-semibold tracking-wide text-muted uppercase">
              Research Cycles ({cycles.length})
            </div>
            <span className="text-[11px] text-faint">Newest first</span>
          </div>
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2.5">
            {cycles.map((cycle) => {
              const selected = activeCycle?.id === cycle.id;
              const targetApp = apps.find((a) => a.id === cycle.targetAppId);
              return (
                <button
                  key={cycle.id}
                  type="button"
                  onClick={() => setSelectedCycleId(cycle.id)}
                  className={`w-full rounded-lg border p-3 text-left transition ${
                    selected
                      ? "border-accent/60 bg-accent-soft/45"
                      : "border-border bg-surface-2/60 hover:border-border-strong hover:bg-surface-2"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="line-clamp-2 text-xs font-semibold text-text">
                      {cycle.topic}
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                        cycle.mode === "live"
                          ? "border-accent/40 bg-accent-soft text-accent"
                          : "border-border-strong bg-surface-3 text-muted"
                      }`}
                    >
                      {cycle.mode === "live" ? "Live" : "Demo"}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                    <span>{cycle.discoveredPatternIds.length} patterns</span>
                    <span>·</span>
                    <span>{cycle.sources.length} sources</span>
                    {targetApp && (
                      <>
                        <span>·</span>
                        <span className="text-violet">{targetApp.name}</span>
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Inspectable Research Trace & Discovered Patterns */}
        <section className="col-span-8 flex min-h-0 flex-col rounded-xl border border-border bg-surface">
          {!activeCycle ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-sm text-muted">
              <Compass className="mb-2 h-8 w-8 text-faint" />
              Run a UX scan above to inspect directions, sources, and synthesized UX principles.
            </div>
          ) : (
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
              {/* Cycle Summary Header */}
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold text-text">{activeCycle.topic}</h2>
                    <span className="rounded-full border border-border bg-surface-2 px-2 py-0.5 text-[11px] text-muted">
                      {activeCycle.modelUsed}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">
                    {activeCycle.executiveSummary}
                  </p>
                </div>
              </div>

              {/* 4-Stage Inspectable Research Trace */}
              <div className="rounded-xl border border-border bg-surface-2/60 p-3">
                <div className="mb-2 text-[11px] font-semibold tracking-wide text-muted uppercase">
                  Research Trace (Plan → Retrieve → Evaluate → Recommend)
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {activeCycle.trace.map((step) => (
                    <div
                      key={step.stage}
                      className="rounded-lg border border-border bg-surface p-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold capitalize text-text">
                          {step.stage}
                        </span>
                        {step.status === "completed" ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-accent" />
                        ) : (
                          <SkipForward className="h-3.5 w-3.5 text-warning" />
                        )}
                      </div>
                      <p className="mt-1.5 text-[11px] leading-snug text-muted">{step.summary}</p>
                      <div className="mt-1.5 text-[10px] text-faint">{step.durationMs} ms</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Discovered UX Patterns */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-xs font-semibold tracking-wide text-muted uppercase">
                    Discovered UX Principles ({cyclePatterns.length})
                  </h3>
                </div>
                <div className="space-y-2.5">
                  {cyclePatterns.map((pat) => (
                    <div
                      key={pat.id}
                      className="rounded-xl border border-border bg-surface-2/70 p-3.5 transition hover:border-border-strong"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-text">{pat.title}</span>
                            <MaturityBadge maturity={pat.maturity} />
                            <StatusBadge status={pat.status} />
                          </div>
                          <p className="mt-1 text-xs text-muted">{pat.tagline}</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenPattern(pat.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-text transition hover:border-border-strong"
                          >
                            <span>Inspect</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={spinningPatternId === pat.id}
                            onClick={() => void onSpinSandboxFromPattern(pat.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-violet/45 bg-violet-soft px-2.5 py-1.5 text-xs font-medium text-violet transition hover:bg-violet/25 disabled:opacity-50"
                          >
                            {spinningPatternId === pat.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <FlaskConical className="h-3.5 w-3.5" />
                            )}
                            <span>{pat.sandboxId ? "Open Sandbox" : "Spin Up Test Project"}</span>
                          </button>
                        </div>
                      </div>

                      {pat.realWorldExamples.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {pat.realWorldExamples.map((ex, i) => (
                            <span
                              key={i}
                              className="rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] text-muted"
                            >
                              <strong className="text-text">{ex.product}:</strong> {ex.howTheyUseIt}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Grounded Sources & Directions */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border bg-surface-2/50 p-3">
                  <div className="mb-2 text-[11px] font-semibold tracking-wide text-muted uppercase">
                    Planned Directions ({activeCycle.directions.length})
                  </div>
                  <div className="space-y-2">
                    {activeCycle.directions.map((dir) => (
                      <div
                        key={dir.id}
                        className="rounded-lg border border-border bg-surface p-2.5"
                      >
                        <div className="text-xs font-medium text-text">
                          <span className="mr-1.5 font-mono text-accent">{dir.id}</span>
                          {dir.angle}
                        </div>
                        <p className="mt-1 text-[11px] text-muted">{dir.rationale}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-surface-2/50 p-3">
                  <div className="mb-2 text-[11px] font-semibold tracking-wide text-muted uppercase">
                    Retrieved Sources ({activeCycle.sources.length})
                  </div>
                  <div className="space-y-2">
                    {activeCycle.sources.length === 0 ? (
                      <div className="text-xs text-faint">No external sources captured.</div>
                    ) : (
                      activeCycle.sources.map((src) => (
                        <a
                          key={src.id}
                          href={src.url}
                          target="_blank"
                          rel="noreferrer"
                          className="block rounded-lg border border-border bg-surface p-2.5 transition hover:border-accent/50"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs font-medium text-text">
                            <span className="truncate">{src.title}</span>
                            <ExternalLink className="h-3 w-3 shrink-0 text-muted" />
                          </div>
                          <div className="mt-0.5 text-[11px] text-accent">{src.domain}</div>
                        </a>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
