"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Code2,
  Download,
  FileText,
  FlaskConical,
  FolderPlus,
  Loader2,
  Monitor,
  Play,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Tablet,
} from "lucide-react";
import type { PortfolioApp, ProviderStatus, UxSandbox } from "@/lib/domain/types";
import { CopyButton } from "@/components/ui/copy-button";
import { InlineConfirmButton } from "@/components/ui/inline-confirm-button";

interface SandboxViewProps {
  sandboxes: UxSandbox[];
  apps: PortfolioApp[];
  providerStatus: ProviderStatus;
  selectedSandboxId?: string | null;
  onSelectSandbox: (id: string) => void;
  onGenerateCustomSandbox: (payload: {
    customPrompt: string;
    targetAppId?: string;
  }) => Promise<string | null>;
  onSaveSandboxHtml: (id: string, html: string) => Promise<void>;
  onDeleteSandbox: (id: string) => Promise<void>;
  onScaffoldLocal: (id: string) => Promise<{ projectDir: string; filesWritten: string[] }>;
}

export function SandboxView({
  sandboxes,
  apps,
  providerStatus,
  selectedSandboxId,
  onSelectSandbox,
  onGenerateCustomSandbox,
  onSaveSandboxHtml,
  onDeleteSandbox,
  onScaffoldLocal,
}: SandboxViewProps) {
  const [tab, setTab] = useState<"preview" | "code" | "brief">("preview");
  const [viewport, setViewport] = useState<"full" | "tablet" | "mobile">("full");
  const [reloadNonce, setReloadNonce] = useState(0);
  const [codeDrafts, setCodeDrafts] = useState<Record<string, string>>({});
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [customPrompt, setCustomPrompt] = useState("");
  const [targetAppId, setTargetAppId] = useState("");
  const [generating, setGenerating] = useState(false);
  const [savingCode, setSavingCode] = useState(false);
  const [scaffolding, setScaffolding] = useState(false);
  const [scaffoldBanner, setScaffoldBanner] = useState<{
    projectDir: string;
    filesCount: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const active = sandboxes.find((s) => s.id === selectedSandboxId) ?? sandboxes[0];
  const liveHtml = active ? (codeDrafts[active.id] ?? active.html) : "";
  const hasUnsavedCode = Boolean(
    active && codeDrafts[active.id] !== undefined && codeDrafts[active.id] !== active.html,
  );

  const previewWidth = viewport === "full" ? "100%" : viewport === "tablet" ? "768px" : "390px";

  async function handleCustomSpinUp(e: React.FormEvent) {
    e.preventDefault();
    if (customPrompt.trim().length < 5 || generating) return;
    setError(null);
    setGenerating(true);
    try {
      const newId = await onGenerateCustomSandbox({
        customPrompt: customPrompt.trim(),
        targetAppId: targetAppId || undefined,
      });
      if (newId) {
        onSelectSandbox(newId);
        setCustomPrompt("");
        setTab("preview");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate sandbox.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleSaveCode() {
    if (!active) return;
    setSavingCode(true);
    setError(null);
    try {
      await onSaveSandboxHtml(active.id, liveHtml);
      setCodeDrafts((prev) => {
        const next = { ...prev };
        delete next[active.id];
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save sandbox edits.");
    } finally {
      setSavingCode(false);
    }
  }

  async function handleScaffold() {
    if (!active || scaffolding) return;
    setScaffolding(true);
    setError(null);
    setScaffoldBanner(null);
    try {
      const res = await onScaffoldLocal(active.id);
      setScaffoldBanner({ projectDir: res.projectDir, filesCount: res.filesWritten.length });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to scaffold local project.");
    } finally {
      setScaffolding(false);
    }
  }

  return (
    <div className="grid h-full min-h-0 grid-cols-12 gap-3 p-4">
      {/* Left Rail: Custom Sandbox Spawner + Saved Sandboxes */}
      <div className="col-span-3 flex min-h-0 flex-col gap-3">
        <form
          onSubmit={(e) => void handleCustomSpinUp(e)}
          className={`rounded-xl border border-border bg-surface p-3 ${generating ? "scan-active" : ""}`}
        >
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-violet uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Spin Up Test Project</span>
          </div>
          <textarea
            rows={2}
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder="Describe any UX interaction to prototype A/B (e.g. 'multi-select bulk action floating dock')..."
            className="w-full resize-none rounded-lg border border-border bg-surface-2 p-2 text-xs text-text placeholder:text-faint focus:border-violet focus:outline-none"
          />
          <div className="mt-2 flex items-center gap-1.5">
            <select
              aria-label="Target app for sandbox"
              value={targetAppId}
              onChange={(e) => setTargetAppId(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-border bg-surface-2 px-2 py-1.5 text-[11px] text-text focus:border-violet focus:outline-none"
            >
              <option value="">Any App</option>
              {apps.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={generating || customPrompt.trim().length < 5}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-violet px-2.5 py-1.5 text-xs font-semibold text-bg transition hover:opacity-90 disabled:opacity-50"
            >
              {generating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FlaskConical className="h-3.5 w-3.5" />
              )}
              <span>Spin Up</span>
            </button>
          </div>
        </form>

        <section className="flex min-h-0 flex-1 flex-col rounded-xl border border-border bg-surface">
          <div className="border-b border-border px-3 py-2.5 text-xs font-semibold tracking-wide text-muted uppercase">
            UX Sandboxes ({sandboxes.length})
          </div>
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2">
            {sandboxes.map((sbx) => {
              const selected = active?.id === sbx.id;
              return (
                <button
                  key={sbx.id}
                  type="button"
                  onClick={() => {
                    onSelectSandbox(sbx.id);
                    setScaffoldBanner(null);
                    setError(null);
                  }}
                  className={`w-full rounded-lg border p-2.5 text-left transition ${
                    selected
                      ? "border-violet/60 bg-violet-soft/50"
                      : "border-border bg-surface-2/60 hover:border-border-strong"
                  }`}
                >
                  <div className="text-xs font-semibold text-text">{sbx.title}</div>
                  <p className="mt-1 line-clamp-2 text-[11px] text-muted">{sbx.subtitle}</p>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] text-faint">
                    <span>{sbx.mode === "live-ai" ? "AI Generated" : "Curated A/B"}</span>
                    {sbx.lastScaffoldedPath && <span className="text-accent">Scaffolded</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Main Lab Stage */}
      <section className="col-span-9 flex min-h-0 flex-col rounded-xl border border-border bg-surface">
        {!active ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-sm text-muted">
            <FlaskConical className="mb-2 h-8 w-8 text-faint" />
            Select a sandbox or spin up a new interactive UX test project on the left.
          </div>
        ) : (
          <>
            {/* Top Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-lg border border-border bg-surface-2 p-0.5 text-xs">
                  {(
                    [
                      ["preview", "Live Preview", Play],
                      ["code", "Edit Code", Code2],
                      ["brief", "Agent Brief", FileText],
                    ] as const
                  ).map(([id, label, Icon]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setTab(id)}
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                        tab === id ? "bg-violet-soft text-violet" : "text-muted hover:text-text"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>

                {tab === "preview" && (
                  <div className="inline-flex rounded-lg border border-border bg-surface-2 p-0.5">
                    {(
                      [
                        ["full", "Desktop", Monitor],
                        ["tablet", "Tablet", Tablet],
                        ["mobile", "Mobile", Smartphone],
                      ] as const
                    ).map(([vp, label, Icon]) => (
                      <button
                        key={vp}
                        type="button"
                        title={label}
                        aria-label={`${label} viewport`}
                        onClick={() => setViewport(vp)}
                        className={`rounded-md p-1.5 transition ${
                          viewport === vp
                            ? "bg-surface-3 text-accent"
                            : "text-muted hover:text-text"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </button>
                    ))}
                    <button
                      type="button"
                      title="Reset live preview state"
                      aria-label="Reload preview"
                      onClick={() => setReloadNonce((n) => n + 1)}
                      className="rounded-md p-1.5 text-muted transition hover:text-text"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {hasUnsavedCode && (
                  <button
                    type="button"
                    disabled={savingCode}
                    onClick={() => void handleSaveCode()}
                    className="inline-flex items-center gap-1 rounded-lg bg-accent px-2.5 py-1.5 text-xs font-semibold text-accent-ink transition hover:bg-accent-strong"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{savingCode ? "Saving..." : "Save Code"}</span>
                  </button>
                )}

                <a
                  href={`/api/sandboxes/${active.id}/export`}
                  download
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-2.5 py-1.5 text-xs font-medium text-text transition hover:border-accent/50"
                >
                  <Download className="h-3.5 w-3.5 text-accent" />
                  <span>Starter .zip</span>
                </a>

                <button
                  type="button"
                  disabled={scaffolding}
                  onClick={() => void handleScaffold()}
                  title={`Write standalone Vite+React+TS test project into ${providerStatus.sandboxRootDir}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-accent/45 bg-accent-soft px-2.5 py-1.5 text-xs font-medium text-accent transition hover:bg-accent/25 disabled:opacity-50"
                >
                  {scaffolding ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <FolderPlus className="h-3.5 w-3.5" />
                  )}
                  <span>Scaffold Local App</span>
                </button>

                <CopyButton text={active.agentBrief} label="Copy Brief" copiedLabel="Copied" />

                <InlineConfirmButton
                  compact
                  ariaLabel={`Delete ${active.title}`}
                  onConfirm={() => onDeleteSandbox(active.id)}
                />
              </div>
            </div>

            {error && (
              <div className="mx-3.5 mt-2.5 rounded-lg border border-danger/40 bg-danger-soft px-3 py-2 text-xs text-danger">
                {error}
              </div>
            )}

            {scaffoldBanner && (
              <div className="mx-3.5 mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-accent/45 bg-accent-soft px-3 py-2 text-xs text-text">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" />
                  <span>
                    Scaffolded <strong>{scaffoldBanner.filesCount} files</strong> to{" "}
                    <code className="rounded bg-bg/70 px-1.5 py-0.5 font-mono text-[11px] text-accent">
                      {scaffoldBanner.projectDir}
                    </code>
                  </span>
                </div>
                <CopyButton
                  text={`cd "${scaffoldBanner.projectDir}" ; pnpm install ; pnpm dev`}
                  label="Copy Run Cmd"
                  copiedLabel="Copied"
                />
              </div>
            )}

            {/* Main Content Area */}
            <div className="min-h-0 flex-1 overflow-hidden p-3.5">
              {tab === "preview" && (
                <div className="grid h-full min-h-0 grid-cols-12 gap-3">
                  <div className="col-span-9 flex min-h-0 items-stretch justify-center overflow-auto rounded-xl border border-border bg-bg p-2.5">
                    <iframe
                      key={`${active.id}-${reloadNonce}`}
                      title={active.title}
                      srcDoc={liveHtml}
                      sandbox="allow-scripts"
                      style={{ width: previewWidth }}
                      className="h-full rounded-lg border border-border bg-[#0b0e14] transition-[width] duration-200"
                    />
                  </div>
                  <aside className="col-span-3 flex min-h-0 flex-col rounded-xl border border-border bg-surface-2/60 p-3">
                    <div className="text-xs font-semibold text-text">{active.title}</div>
                    <p className="mt-1 text-[11px] leading-relaxed text-muted">
                      {active.principleSummary}
                    </p>
                    <div className="mt-3 mb-2 text-[11px] font-semibold tracking-wide text-accent uppercase">
                      Evaluation Checklist
                    </div>
                    <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
                      {active.checklist.map((item, idx) => {
                        const key = `${active.id}:${idx}`;
                        const done = Boolean(checkedSteps[key]);
                        return (
                          <label
                            key={key}
                            className="flex cursor-pointer items-start gap-2 rounded-lg border border-border bg-surface p-2 text-[11px] leading-snug text-text/90"
                          >
                            <input
                              type="checkbox"
                              checked={done}
                              onChange={() =>
                                setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }))
                              }
                              className="mt-0.5 accent-emerald-400"
                            />
                            <span className={done ? "text-faint line-through" : ""}>{item}</span>
                          </label>
                        );
                      })}
                    </div>
                    {active.lastScaffoldedPath && (
                      <div className="mt-2 rounded-lg border border-border bg-surface p-2 text-[10px] text-muted">
                        <div className="font-semibold text-accent">Last local scaffold:</div>
                        <div className="mt-0.5 break-all font-mono">
                          {active.lastScaffoldedPath}
                        </div>
                      </div>
                    )}
                  </aside>
                </div>
              )}

              {tab === "code" && (
                <div className="flex h-full min-h-0 flex-col gap-2">
                  <div className="flex items-center justify-between text-xs text-muted">
                    <span>
                      Edit the self-contained HTML/CSS/JS prototype live. Switch back to Live
                      Preview at any time to test changes immediately.
                    </span>
                    <button
                      type="button"
                      disabled={!hasUnsavedCode}
                      onClick={() =>
                        setCodeDrafts((prev) => {
                          const next = { ...prev };
                          delete next[active.id];
                          return next;
                        })
                      }
                      className="text-xs text-muted underline hover:text-text disabled:opacity-40"
                    >
                      Revert unsaved edits
                    </button>
                  </div>
                  <textarea
                    value={liveHtml}
                    onChange={(e) =>
                      setCodeDrafts((prev) => ({ ...prev, [active.id]: e.target.value }))
                    }
                    spellCheck={false}
                    className="min-h-0 flex-1 resize-none rounded-xl border border-border bg-bg p-3 font-mono text-xs leading-relaxed text-text focus:border-violet focus:outline-none"
                  />
                </div>
              )}

              {tab === "brief" && (
                <div className="flex h-full min-h-0 flex-col gap-2">
                  <div className="flex items-center justify-between text-xs text-muted">
                    <span>
                      Copy this implementation brief directly into Antigravity, Codex, or Claude to
                      adopt this UX principle into one of your own apps.
                    </span>
                    <CopyButton
                      text={active.agentBrief}
                      label="Copy Full Brief"
                      copiedLabel="Copied"
                    />
                  </div>
                  <pre className="min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap rounded-xl border border-border bg-bg p-4 font-mono text-xs leading-relaxed text-text/90">
                    {active.agentBrief}
                  </pre>
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
