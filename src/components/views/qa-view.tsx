"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BookmarkPlus,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Globe,
  Loader2,
  MessageSquareQuote,
  Send,
  ShieldCheck,
} from "lucide-react";
import { buildQaAgentBrief } from "@/lib/domain/brief";
import type { PortfolioApp, ProviderStatus, QaThread } from "@/lib/domain/types";
import { CopyButton } from "@/components/ui/copy-button";
import { InlineConfirmButton } from "@/components/ui/inline-confirm-button";

interface QaViewProps {
  threads: QaThread[];
  apps: PortfolioApp[];
  providerStatus: ProviderStatus;
  onAskQuestion: (payload: {
    question: string;
    targetAppId?: string;
    useWebGrounding: boolean;
  }) => Promise<string | null>;
  onDeleteThread: (id: string) => Promise<void>;
  onPromoteToPattern: (thread: QaThread) => Promise<void>;
  onSpinSandboxFromQa: (qaId: string) => Promise<void>;
  spinningQaId: string | null;
}

const SAMPLE_QUESTIONS = [
  "How should a dense creative tool handle undo/redo history and non-destructive editing?",
  "What is the best UX for multi-filter search bars without overwhelming casual users?",
  "When should we use a slide-over drawer vs. a centered modal vs. an inline expansion?",
  "How do Linear, Figma, and Stripe design empty states that teach the product immediately?",
];

export function QaView({
  threads,
  apps,
  providerStatus,
  onAskQuestion,
  onDeleteThread,
  onPromoteToPattern,
  onSpinSandboxFromQa,
  spinningQaId,
}: QaViewProps) {
  const [question, setQuestion] = useState("");
  const [targetAppId, setTargetAppId] = useState("");
  const [useWebGrounding, setUseWebGrounding] = useState(true);
  const [asking, setAsking] = useState(false);
  const [promotingId, setPromotingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string>(threads[0]?.id ?? "");

  const activeThread = threads.find((t) => t.id === selectedId) ?? threads[0];
  const activeApp = activeThread?.targetAppId
    ? apps.find((a) => a.id === activeThread.targetAppId)
    : undefined;

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault();
    if (question.trim().length < 5 || asking) return;
    setError(null);
    setAsking(true);
    try {
      const id = await onAskQuestion({
        question: question.trim(),
        targetAppId: targetAppId || undefined,
        useWebGrounding,
      });
      if (id) {
        setSelectedId(id);
        setQuestion("");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to answer UX question.");
    } finally {
      setAsking(false);
    }
  }

  async function handlePromote(thread: QaThread) {
    setPromotingId(thread.id);
    try {
      await onPromoteToPattern(thread);
    } finally {
      setPromotingId(null);
    }
  }

  return (
    <div className="grid h-full min-h-0 grid-cols-12 gap-3 p-4">
      {/* Left: Ask Composer + Thread History */}
      <div className="col-span-4 flex min-h-0 flex-col gap-3">
        <form
          onSubmit={(e) => void handleAsk(e)}
          className={`rounded-xl border border-border bg-surface p-3.5 ${asking ? "scan-active" : ""}`}
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-accent uppercase">
              Ask Battle-Hardened UX
            </span>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-muted">
              <input
                type="checkbox"
                checked={useWebGrounding}
                onChange={(e) => setUseWebGrounding(e.target.checked)}
                className="accent-emerald-400"
              />
              <Globe className="h-3 w-3 text-accent" />
              <span>Live web grounding</span>
            </label>
          </div>

          <textarea
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask any UX dilemma — get an opinionated verdict backed by shipped real-world products, tradeoffs, and WCAG rules..."
            className="w-full resize-none rounded-lg border border-border bg-surface-2 p-2.5 text-xs leading-relaxed text-text placeholder:text-faint focus:border-accent focus:outline-none"
          />

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <select
              aria-label="Context app for UX question"
              value={targetAppId}
              onChange={(e) => setTargetAppId(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-border bg-surface-2 px-2 py-1.5 text-xs text-text focus:border-accent focus:outline-none"
            >
              <option value="">General Product UX</option>
              {apps.map((app) => (
                <option key={app.id} value={app.id}>
                  App: {app.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={asking || question.trim().length < 5}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-accent-ink transition hover:bg-accent-strong disabled:opacity-50"
            >
              {asking ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  <span>Ask UX</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {SAMPLE_QUESTIONS.slice(0, 2).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setQuestion(q)}
                className="line-clamp-1 rounded-md border border-border bg-surface-2 px-2 py-1 text-left text-[11px] text-muted transition hover:border-border-strong hover:text-text"
              >
                {q}
              </button>
            ))}
          </div>

          {!providerStatus.geminiConfigured && (
            <div className="mt-2 text-[11px] text-warning">
              Offline heuristic mode — add GEMINI_API_KEY in Settings for live grounded Q&A.
            </div>
          )}

          {error && (
            <div className="mt-2 rounded-lg border border-danger/40 bg-danger-soft px-2.5 py-1.5 text-xs text-danger">
              {error}
            </div>
          )}
        </form>

        {/* Thread History */}
        <section className="flex min-h-0 flex-1 flex-col rounded-xl border border-border bg-surface">
          <div className="border-b border-border px-3.5 py-2.5 text-xs font-semibold tracking-wide text-muted uppercase">
            UX Q&A Dossiers ({threads.length})
          </div>
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2.5">
            {threads.map((t) => {
              const selected = activeThread?.id === t.id;
              return (
                <div
                  key={t.id}
                  onClick={() => setSelectedId(t.id)}
                  className={`cursor-pointer rounded-lg border p-3 transition ${
                    selected
                      ? "border-accent/60 bg-accent-soft/40"
                      : "border-border bg-surface-2/60 hover:border-border-strong"
                  }`}
                >
                  <div className="line-clamp-2 text-xs font-medium text-text">{t.question}</div>
                  <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted">
                    <span>{t.realWorldExamples.length} real examples</span>
                    <span className={t.mode === "live" ? "text-accent" : "text-faint"}>
                      {t.mode === "live" ? "Live Grounded" : "Curated"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Right: Battle-Hardened Answer Dossier */}
      <section className="col-span-8 flex min-h-0 flex-col rounded-xl border border-border bg-surface">
        {!activeThread ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-sm text-muted">
            <MessageSquareQuote className="mb-2 h-8 w-8 text-faint" />
            Ask a UX question on the left to get real-world product examples and actionable
            checklists.
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
              <div className="flex items-center gap-2 text-xs text-muted">
                <span className="rounded-full border border-border bg-surface-2 px-2 py-0.5 font-medium text-text">
                  {activeThread.modelUsed}
                </span>
                {activeApp && (
                  <span className="rounded-full border border-violet/40 bg-violet-soft px-2 py-0.5 text-violet">
                    Context: {activeApp.name}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={spinningQaId === activeThread.id}
                  onClick={() => void onSpinSandboxFromQa(activeThread.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-violet/45 bg-violet-soft px-2.5 py-1.5 text-xs font-medium text-violet transition hover:bg-violet/25 disabled:opacity-50"
                >
                  {spinningQaId === activeThread.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <FlaskConical className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {activeThread.linkedSandboxId ? "Open Sandbox" : "Spin Up Test Project"}
                  </span>
                </button>

                {!activeThread.linkedPatternId && (
                  <button
                    type="button"
                    disabled={promotingId === activeThread.id}
                    onClick={() => void handlePromote(activeThread)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-2.5 py-1.5 text-xs font-medium text-text transition hover:border-accent/50"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5 text-accent" />
                    <span>Save to Library</span>
                  </button>
                )}

                <CopyButton
                  text={buildQaAgentBrief(activeThread, activeApp)}
                  label="Copy Brief"
                  copiedLabel="Brief Copied"
                />

                <InlineConfirmButton
                  compact
                  ariaLabel="Delete Q&A thread"
                  onConfirm={() => onDeleteThread(activeThread.id)}
                />
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
              <h2 className="text-base font-semibold leading-snug text-text">
                {activeThread.question}
              </h2>

              {/* Verdict Callout */}
              <div className="rounded-xl border border-accent/40 bg-accent-soft/45 p-3.5">
                <div className="text-[11px] font-semibold tracking-wide text-accent uppercase">
                  Battle-Hardened Verdict
                </div>
                <p className="mt-1 text-sm leading-relaxed text-text">{activeThread.verdict}</p>
              </div>

              {/* Recommended Pattern */}
              <div className="rounded-xl border border-border bg-surface-2/60 p-3.5">
                <div className="text-[11px] font-semibold tracking-wide text-muted uppercase">
                  Recommended Interaction Pattern
                </div>
                <p className="mt-1 text-xs leading-relaxed text-text/95">
                  {activeThread.recommendedPattern}
                </p>
              </div>

              {/* Real-World Shipped Examples */}
              <div>
                <div className="mb-2 text-[11px] font-semibold tracking-wide text-muted uppercase">
                  Real-World Shipped Examples
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {activeThread.realWorldExamples.map((ex, i) => (
                    <div key={i} className="rounded-xl border border-border bg-surface-2/70 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-accent">{ex.product}</span>
                        {ex.url && (
                          <a
                            href={ex.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-muted hover:text-text"
                            aria-label={`Open ${ex.product}`}
                          >
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-text">{ex.howTheyUseIt}</p>
                      <p className="mt-1.5 text-[11px] text-muted">
                        <strong className="text-text/80">Why it works:</strong> {ex.whyItWorks}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tradeoffs & Anti-Patterns */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border bg-surface-2/50 p-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-warning uppercase">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Tradeoffs & Edge Cases</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-muted">
                    {activeThread.tradeoffs.map((item, i) => (
                      <li key={i} className="leading-snug">
                        • {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-danger/30 bg-danger-soft/35 p-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-danger uppercase">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Anti-Patterns to Avoid</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-text/90">
                    {activeThread.antiPatterns.map((item, i) => (
                      <li key={i} className="leading-snug">
                        • {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Implementation & Accessibility Checklists */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border bg-surface-2/50 p-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-accent uppercase">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Implementation Checklist</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-text/90">
                    {activeThread.implementationChecklist.map((item, i) => (
                      <li key={i} className="leading-snug">
                        ✓ {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-border bg-surface-2/50 p-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-info uppercase">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Accessibility & Keyboard</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-text/90">
                    {activeThread.accessibilityChecklist.map((item, i) => (
                      <li key={i} className="leading-snug">
                        ✓ {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Sources */}
              {activeThread.sources.length > 0 && (
                <div className="rounded-xl border border-border bg-surface-2/40 p-3">
                  <div className="mb-2 text-[11px] font-semibold tracking-wide text-muted uppercase">
                    Verified Sources & References
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activeThread.sources.map((src, i) => (
                      <a
                        key={i}
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1 text-xs text-muted transition hover:border-accent/50 hover:text-text"
                      >
                        <span className="max-w-[260px] truncate">{src.title}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
