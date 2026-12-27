"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Library,
  Loader2,
  Search,
  ShieldCheck,
} from "lucide-react";
import { buildPatternAgentBrief } from "@/lib/domain/brief";
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
  type EvaluationStatus,
  type PortfolioApp,
  type UxMaturity,
  type UxPattern,
} from "@/lib/domain/types";
import { MaturityBadge, StatusBadge } from "@/components/ui/badges";
import { CopyButton } from "@/components/ui/copy-button";
import { InlineConfirmButton } from "@/components/ui/inline-confirm-button";

interface LibraryViewProps {
  patterns: UxPattern[];
  apps: PortfolioApp[];
  initialSelectedPatternId?: string | null;
  onUpdatePattern: (
    id: string,
    patch: { status?: EvaluationStatus; notes?: string; applicableAppIds?: string[] },
  ) => Promise<void>;
  onDeletePattern: (id: string) => Promise<void>;
  onSpinSandboxFromPattern: (patternId: string) => Promise<void>;
  spinningPatternId: string | null;
}

const ALL_STATUSES: EvaluationStatus[] = ["new", "evaluating", "adopt", "watch", "dismissed"];

export function LibraryView({
  patterns,
  apps,
  initialSelectedPatternId,
  onUpdatePattern,
  onDeletePattern,
  onSpinSandboxFromPattern,
  spinningPatternId,
}: LibraryViewProps) {
  const [query, setQuery] = useState("");
  const [maturityFilter, setMaturityFilter] = useState<"all" | UxMaturity>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | EvaluationStatus>("all");
  const [selectedId, setSelectedId] = useState<string>(
    initialSelectedPatternId || patterns[0]?.id || "",
  );
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingNotes, setSavingNotes] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return patterns.filter((p) => {
      if (maturityFilter !== "all" && p.maturity !== maturityFilter) return false;
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (!q) return true;
      const hay =
        `${p.title} ${p.tagline} ${p.summary} ${p.category} ${p.realWorldExamples.map((e) => e.product).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [patterns, query, maturityFilter, statusFilter]);

  const active =
    filtered.find((p) => p.id === selectedId) ??
    patterns.find((p) => p.id === selectedId) ??
    filtered[0];

  const currentNotes = active ? (noteDrafts[active.id] ?? active.notes) : "";

  async function saveNotes() {
    if (!active) return;
    setSavingNotes(true);
    try {
      await onUpdatePattern(active.id, { notes: currentNotes });
    } finally {
      setSavingNotes(false);
    }
  }

  async function toggleAppLink(pattern: UxPattern, appId: string) {
    const exists = pattern.applicableAppIds.includes(appId);
    const next = exists
      ? pattern.applicableAppIds.filter((id) => id !== appId)
      : [...pattern.applicableAppIds, appId];
    await onUpdatePattern(pattern.id, { applicableAppIds: next });
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 p-4">
      {/* Compact Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2.5">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search UX principles, products (Linear, Figma, Stripe)..."
            className="w-full rounded-lg border border-border bg-surface-2 py-1.5 pr-3 pl-8 text-xs text-text placeholder:text-faint focus:border-accent focus:outline-none"
          />
        </div>

        <div className="inline-flex rounded-lg border border-border bg-surface-2 p-0.5 text-xs">
          {(
            [
              ["all", "All Maturity"],
              ["emerging", "Emerging"],
              ["battle-tested", "Battle-Tested"],
              ["evolving", "Evolving"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setMaturityFilter(val)}
              className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                maturityFilter === val ? "bg-accent-soft text-accent" : "text-muted hover:text-text"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter by evaluation status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "all" | EvaluationStatus)}
          className="rounded-lg border border-border bg-surface-2 px-2.5 py-1.5 text-xs text-text focus:border-accent focus:outline-none"
        >
          <option value="all">All Statuses</option>
          {ALL_STATUSES.map((st) => (
            <option key={st} value={st}>
              {STATUS_LABELS[st]}
            </option>
          ))}
        </select>
      </div>

      {/* Split List + Detail Dossier */}
      <div className="grid min-h-0 flex-1 grid-cols-12 gap-3">
        {/* Left List */}
        <section className="col-span-4 flex min-h-0 flex-col rounded-xl border border-border bg-surface">
          <div className="border-b border-border px-3.5 py-2.5 text-xs font-semibold tracking-wide text-muted uppercase">
            UX Patterns ({filtered.length})
          </div>
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2.5">
            {filtered.length === 0 ? (
              <div className="p-6 text-center text-xs text-muted">
                No UX patterns match your filter.
              </div>
            ) : (
              filtered.map((p) => {
                const selected = active?.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    className={`w-full rounded-lg border p-3 text-left transition ${
                      selected
                        ? "border-accent/60 bg-accent-soft/40"
                        : "border-border bg-surface-2/60 hover:border-border-strong"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-text">{p.title}</span>
                      {p.sandboxId && (
                        <FlaskConical
                          className="h-3.5 w-3.5 shrink-0 text-violet"
                          aria-label="Has live sandbox"
                        />
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] text-muted">{p.tagline}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <MaturityBadge maturity={p.maturity} />
                      <StatusBadge status={p.status} />
                      <span className="text-[10px] text-faint">{CATEGORY_LABELS[p.category]}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Right Detail */}
        <section className="col-span-8 flex min-h-0 flex-col rounded-xl border border-border bg-surface">
          {!active ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-sm text-muted">
              <Library className="mb-2 h-8 w-8 text-faint" />
              Select a UX pattern to inspect evidence, real-world examples, and evaluation notes.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[11px] font-medium text-muted">Evaluation:</span>
                  {ALL_STATUSES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => void onUpdatePattern(active.id, { status: st })}
                      className={`rounded-md border px-2 py-1 text-[11px] font-medium transition ${
                        active.status === st
                          ? "border-accent/60 bg-accent-soft text-accent"
                          : "border-border bg-surface-2 text-muted hover:text-text"
                      }`}
                    >
                      {STATUS_LABELS[st]}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={spinningPatternId === active.id}
                    onClick={() => void onSpinSandboxFromPattern(active.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-violet/45 bg-violet-soft px-2.5 py-1.5 text-xs font-medium text-violet transition hover:bg-violet/25 disabled:opacity-50"
                  >
                    {spinningPatternId === active.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <FlaskConical className="h-3.5 w-3.5" />
                    )}
                    <span>{active.sandboxId ? "Open Live Sandbox" : "Spin Up Test Project"}</span>
                  </button>

                  <CopyButton
                    text={buildPatternAgentBrief(active)}
                    label="Copy Brief"
                    copiedLabel="Copied"
                  />

                  <InlineConfirmButton
                    compact
                    ariaLabel={`Delete ${active.title}`}
                    onConfirm={() => onDeletePattern(active.id)}
                  />
                </div>
              </div>

              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-text">{active.title}</h2>
                    <MaturityBadge maturity={active.maturity} />
                    <span className="rounded-full border border-border bg-surface-2 px-2 py-0.5 text-[11px] text-muted">
                      {CATEGORY_LABELS[active.category]}
                    </span>
                    <span className="rounded-full border border-border bg-surface-2 px-2 py-0.5 text-[11px] text-muted">
                      Evidence: {active.evidenceStrength}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-text/95">{active.tagline}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">{active.summary}</p>
                </div>

                {/* Target App Applicability Pills */}
                {apps.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-surface-2/50 px-3 py-2">
                    <span className="text-[11px] font-medium text-muted">Apply to My Apps:</span>
                    {apps.map((app) => {
                      const linked = active.applicableAppIds.includes(app.id);
                      return (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => void toggleAppLink(active, app.id)}
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                            linked
                              ? "border-accent/55 bg-accent-soft text-accent"
                              : "border-border bg-surface text-muted hover:text-text"
                          }`}
                        >
                          {linked ? "✓ " : "+ "}
                          {app.name}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Real-World Examples */}
                <div>
                  <div className="mb-2 text-[11px] font-semibold tracking-wide text-muted uppercase">
                    Real-World Shipped Examples
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {active.realWorldExamples.map((ex, i) => (
                      <div key={i} className="rounded-xl border border-border bg-surface-2/70 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-accent">{ex.product}</span>
                          {ex.url && (
                            <a
                              href={ex.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-muted hover:text-text"
                            >
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-text">{ex.howTheyUseIt}</p>
                        <p className="mt-1 text-[11px] text-muted">{ex.whyItWorks}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* When to Use / Avoid When / Tradeoffs */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-border bg-surface-2/50 p-3">
                    <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-accent uppercase">
                      When to Use
                    </div>
                    <ul className="space-y-1 text-xs text-text/90">
                      {active.whenToUse.map((item, i) => (
                        <li key={i}>• {item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-border bg-surface-2/50 p-3">
                    <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-warning uppercase">
                      Avoid When / Tradeoffs
                    </div>
                    <ul className="space-y-1 text-xs text-muted">
                      {[...active.avoidWhen, ...active.tradeoffs].map((item, i) => (
                        <li key={i}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Implementation & Accessibility */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-border bg-surface-2/50 p-3">
                    <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-accent uppercase">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Implementation Steps</span>
                    </div>
                    <ul className="space-y-1 text-xs text-text/90">
                      {active.implementationSteps.map((s, i) => (
                        <li key={i}>
                          {i + 1}. {s}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-border bg-surface-2/50 p-3">
                    <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-info uppercase">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Accessibility & Keyboard</span>
                    </div>
                    <ul className="space-y-1 text-xs text-text/90">
                      {active.accessibilityNotes.map((s, i) => (
                        <li key={i}>✓ {s}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Evaluation Notes */}
                <div className="rounded-xl border border-border bg-surface-2/50 p-3">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">
                      Your Evaluation Notes
                    </span>
                    <button
                      type="button"
                      disabled={savingNotes || currentNotes === active.notes}
                      onClick={() => void saveNotes()}
                      className="rounded-md border border-accent/45 bg-accent-soft px-2.5 py-1 text-[11px] font-medium text-accent transition hover:bg-accent/25 disabled:opacity-40"
                    >
                      {savingNotes ? "Saving..." : "Save Notes"}
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={currentNotes}
                    onChange={(e) =>
                      setNoteDrafts((prev) => ({ ...prev, [active.id]: e.target.value }))
                    }
                    placeholder="Record test impressions, which app screen should adopt this, or edge cases you noticed in the Sandbox..."
                    className="w-full resize-none rounded-lg border border-border bg-surface p-2 text-xs text-text placeholder:text-faint focus:border-accent focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
