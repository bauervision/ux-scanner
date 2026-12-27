"use client";

import { useState } from "react";
import { CheckCircle2, FolderCog, KeyRound, Save, ShieldCheck } from "lucide-react";
import { GEMINI_MODEL_PRESETS, normalizeGeminiModel } from "@/lib/domain/models";
import type { ProviderStatus, ResearchFocus, WorkspaceSettings } from "@/lib/domain/types";
import { InlineConfirmButton } from "@/components/ui/inline-confirm-button";

interface SettingsViewProps {
  settings: WorkspaceSettings;
  providerStatus: ProviderStatus;
  onSaveSettings: (payload: {
    geminiModel?: string;
    sandboxRootDir?: string;
    defaultFocus?: ResearchFocus;
    geminiApiKey?: string | null;
    tavilyApiKey?: string | null;
  }) => Promise<void>;
}

const MODEL_PRESETS = GEMINI_MODEL_PRESETS;

export function SettingsView({ settings, providerStatus, onSaveSettings }: SettingsViewProps) {
  const [geminiKeyInput, setGeminiKeyInput] = useState("");
  const [tavilyKeyInput, setTavilyKeyInput] = useState("");
  const [geminiModel, setGeminiModel] = useState(settings.geminiModel);
  const [sandboxRootDir, setSandboxRootDir] = useState(settings.sandboxRootDir);
  const [defaultFocus, setDefaultFocus] = useState<ResearchFocus>(settings.defaultFocus);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedNotice(null);
    try {
      await onSaveSettings({
        geminiModel: normalizeGeminiModel(geminiModel),
        sandboxRootDir: sandboxRootDir.trim() || "C:\\dev\\ux-sandboxes",
        defaultFocus,
        ...(geminiKeyInput.trim() ? { geminiApiKey: geminiKeyInput.trim() } : {}),
        ...(tavilyKeyInput.trim() ? { tavilyApiKey: tavilyKeyInput.trim() } : {}),
      });
      setGeminiKeyInput("");
      setTavilyKeyInput("");
      setSavedNotice("Settings saved cleanly to local server storage.");
      window.setTimeout(() => setSavedNotice(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col p-4">
      <form onSubmit={(e) => void handleSave(e)} className="grid min-h-0 flex-1 grid-cols-12 gap-4">
        {/* Left Column: AI & Web Grounding Providers */}
        <section className="col-span-6 flex flex-col justify-between rounded-xl border border-border bg-surface p-5">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-accent" />
              <h2 className="text-sm font-semibold text-text">AI & Live Web Grounding Keys</h2>
            </div>
            <p className="text-xs leading-relaxed text-muted">
              Keys are saved strictly on the local server inside ignored{" "}
              <code className="rounded bg-surface-2 px-1 py-0.5 font-mono text-[11px]">
                .ux-scanner-data/secrets.local.json
              </code>{" "}
              (or read from <code className="font-mono text-[11px]">.env.local</code>) and are never
              exposed to browser bundles.
            </p>

            {/* Gemini Key */}
            <div className="rounded-xl border border-border bg-surface-2/60 p-3.5">
              <div className="mb-2 flex items-center justify-between">
                <label className="text-xs font-semibold text-text">
                  Gemini API Key (Research + Search Grounding + Q&A + Sandboxes)
                </label>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                    providerStatus.geminiConfigured
                      ? "border-accent/45 bg-accent-soft text-accent"
                      : "border-warning/40 bg-warning-soft text-warning"
                  }`}
                >
                  {providerStatus.geminiConfigured
                    ? `Active (${providerStatus.geminiSource})`
                    : "Not Configured"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="password"
                  value={geminiKeyInput}
                  onChange={(e) => setGeminiKeyInput(e.target.value)}
                  placeholder={
                    providerStatus.geminiConfigured
                      ? "Enter new key to replace stored local key..."
                      : "AIza..."
                  }
                  className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-text placeholder:text-faint focus:border-accent focus:outline-none"
                />
                {providerStatus.geminiSource === "local" && (
                  <InlineConfirmButton
                    label="Clear"
                    confirmLabel="Remove"
                    onConfirm={() => onSaveSettings({ geminiApiKey: null })}
                  />
                )}
              </div>
            </div>

            {/* Tavily Optional Key */}
            <div className="rounded-xl border border-border bg-surface-2/60 p-3.5">
              <div className="mb-2 flex items-center justify-between">
                <label className="text-xs font-semibold text-text">
                  Tavily API Key (Optional Supplemental Web Search)
                </label>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                    providerStatus.tavilyConfigured
                      ? "border-accent/45 bg-accent-soft text-accent"
                      : "border-border bg-surface text-muted"
                  }`}
                >
                  {providerStatus.tavilyConfigured
                    ? `Active (${providerStatus.tavilySource})`
                    : "Optional"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="password"
                  value={tavilyKeyInput}
                  onChange={(e) => setTavilyKeyInput(e.target.value)}
                  placeholder="tvly-..."
                  className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-text placeholder:text-faint focus:border-accent focus:outline-none"
                />
                {providerStatus.tavilySource === "local" && (
                  <InlineConfirmButton
                    label="Clear"
                    confirmLabel="Remove"
                    onConfirm={() => onSaveSettings({ tavilyApiKey: null })}
                  />
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-surface-2/40 px-3 py-2 text-[11px] text-muted">
            <ShieldCheck className="h-4 w-4 shrink-0 text-accent" />
            <span>
              Gemini built-in Google Search grounding works with just a single{" "}
              <code className="font-mono text-text">GEMINI_API_KEY</code>.
            </span>
          </div>
        </section>

        {/* Right Column: Model, Defaults & Local Sandbox Scaffold Directory */}
        <section className="col-span-6 flex flex-col justify-between rounded-xl border border-border bg-surface p-5">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <FolderCog className="h-4 w-4 text-violet" />
              <h2 className="text-sm font-semibold text-text">
                Model & Test Project Spawner Defaults
              </h2>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text">Gemini Model</label>
              <input
                type="text"
                value={geminiModel}
                onChange={(e) => setGeminiModel(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface-2 px-3 py-2 font-mono text-xs text-text focus:border-accent focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {MODEL_PRESETS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setGeminiModel(m)}
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] transition ${
                      geminiModel === m
                        ? "border-accent/55 bg-accent-soft text-accent"
                        : "border-border bg-surface-2 text-muted hover:text-text"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text">
                Local Sandbox Scaffold Root Folder
              </label>
              <input
                type="text"
                value={sandboxRootDir}
                onChange={(e) => setSandboxRootDir(e.target.value)}
                placeholder="C:\dev\ux-sandboxes"
                className="w-full rounded-lg border border-border bg-surface-2 px-3 py-2 font-mono text-xs text-text focus:border-accent focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-muted">
                Clicking <strong>Scaffold Local App</strong> in Sandbox Lab creates a standalone
                runnable Vite + React + TypeScript project inside a subfolder here (must be outside{" "}
                <code className="font-mono">c:\dev\ux-scanner</code>).
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text">
                Default UX Scan Focus
              </label>
              <div className="inline-flex rounded-lg border border-border bg-surface-2 p-0.5 text-xs">
                {(
                  [
                    ["both", "Emerging + Battle-Tested"],
                    ["emerging", "Emerging First"],
                    ["battle-tested", "Battle-Tested First"],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setDefaultFocus(val)}
                    className={`rounded-md px-3 py-1.5 font-medium transition ${
                      defaultFocus === val
                        ? "bg-accent-soft text-accent"
                        : "text-muted hover:text-text"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2">
            {savedNotice && (
              <div className="flex items-center gap-2 rounded-lg border border-accent/45 bg-accent-soft px-3 py-2 text-xs text-accent">
                <CheckCircle2 className="h-4 w-4" />
                <span>{savedNotice}</span>
              </div>
            )}
            {error && (
              <div className="rounded-lg border border-danger/40 bg-danger-soft px-3 py-2 text-xs text-danger">
                {error}
              </div>
            )}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-ink transition hover:bg-accent-strong disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{saving ? "Saving..." : "Save Configuration"}</span>
              </button>
            </div>
          </div>
        </section>
      </form>
    </div>
  );
}
