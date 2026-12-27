"use client";

import { useState } from "react";
import { AppWindow, Plus } from "lucide-react";
import type { AppPlatform, PortfolioApp, UxPattern } from "@/lib/domain/types";
import { InlineConfirmButton } from "@/components/ui/inline-confirm-button";

interface AppsViewProps {
  apps: PortfolioApp[];
  patterns: UxPattern[];
  onCreateApp: (payload: {
    name: string;
    tagline: string;
    platform: AppPlatform;
    stack: string;
    currentUxChallenges: string[];
    uxGoals: string[];
    accentHue: string;
  }) => Promise<void>;
  onDeleteApp: (id: string) => Promise<void>;
}

const ACCENTS = ["#34d399", "#a78bfa", "#60a5fa", "#fbbf24", "#f472b6", "#2dd4bf"];

export function AppsView({ apps, patterns, onCreateApp, onDeleteApp }: AppsViewProps) {
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [platform, setPlatform] = useState<AppPlatform>("web-desktop");
  const [stack, setStack] = useState("");
  const [challengesRaw, setChallengesRaw] = useState("");
  const [goalsRaw, setGoalsRaw] = useState("");
  const [accentHue, setAccentHue] = useState(ACCENTS[0]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2 || submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      await onCreateApp({
        name: name.trim(),
        tagline: tagline.trim(),
        platform,
        stack: stack.trim(),
        currentUxChallenges: challengesRaw
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        uxGoals: goalsRaw
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        accentHue,
      });
      setName("");
      setTagline("");
      setStack("");
      setChallengesRaw("");
      setGoalsRaw("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add app.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid h-full min-h-0 grid-cols-12 gap-3 p-4">
      {/* Left: Registered Apps */}
      <section className="col-span-7 flex min-h-0 flex-col rounded-xl border border-border bg-surface">
        <div className="border-b border-border px-4 py-3 text-xs font-semibold tracking-wide text-muted uppercase">
          Your App Portfolio ({apps.length}) — Used to Tailor UX Scans & Q&A
        </div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
          {apps.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-sm text-muted">
              <AppWindow className="mb-2 h-8 w-8 text-faint" />
              Add your apps on the right so UX Scanner evaluates patterns directly against your real
              product constraints.
            </div>
          ) : (
            apps.map((app) => {
              const linkedCount = patterns.filter((p) =>
                p.applicableAppIds.includes(app.id),
              ).length;
              return (
                <div
                  key={app.id}
                  className="rounded-xl border border-border bg-surface-2/65 p-4"
                  style={{ borderLeftWidth: 3, borderLeftColor: app.accentHue }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-text">{app.name}</h3>
                        <span className="rounded-full border border-border bg-surface px-2 py-0.5 text-[10px] text-muted">
                          {app.platform}
                        </span>
                        <span className="rounded-full border border-accent/35 bg-accent-soft px-2 py-0.5 text-[10px] text-accent">
                          {linkedCount} linked patterns
                        </span>
                      </div>
                      {app.tagline && <p className="mt-1 text-xs text-muted">{app.tagline}</p>}
                      {app.stack && (
                        <div className="mt-1 font-mono text-[11px] text-faint">{app.stack}</div>
                      )}
                    </div>
                    <InlineConfirmButton
                      compact
                      ariaLabel={`Delete ${app.name}`}
                      onConfirm={() => onDeleteApp(app.id)}
                    />
                  </div>

                  {(app.currentUxChallenges.length > 0 || app.uxGoals.length > 0) && (
                    <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-lg border border-border bg-surface p-2.5">
                        <div className="mb-1 text-[10px] font-semibold tracking-wide text-warning uppercase">
                          UX Challenges
                        </div>
                        <ul className="space-y-1 text-[11px] text-muted">
                          {app.currentUxChallenges.map((c, i) => (
                            <li key={i}>• {c}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-lg border border-border bg-surface p-2.5">
                        <div className="mb-1 text-[10px] font-semibold tracking-wide text-accent uppercase">
                          UX Goals
                        </div>
                        <ul className="space-y-1 text-[11px] text-muted">
                          {app.uxGoals.map((g, i) => (
                            <li key={i}>• {g}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Right: Add New App Form (fits cleanly without scrolling) */}
      <section className="col-span-5 flex min-h-0 flex-col rounded-xl border border-border bg-surface p-4">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wide text-accent uppercase">
          <Plus className="h-4 w-4" />
          <span>Add App to UX Context</span>
        </div>

        <form onSubmit={(e) => void handleAdd(e)} className="flex flex-1 flex-col gap-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-muted">App Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Paipera, Easel, Origo"
                className="w-full rounded-lg border border-border bg-surface-2 px-2.5 py-1.5 text-xs text-text placeholder:text-faint focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-muted">Platform</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as AppPlatform)}
                className="w-full rounded-lg border border-border bg-surface-2 px-2.5 py-1.5 text-xs text-text focus:border-accent focus:outline-none"
              >
                <option value="web-desktop">Desktop Web App</option>
                <option value="ai-workspace">AI Workspace</option>
                <option value="creative-tool">Creative Studio Tool</option>
                <option value="web-responsive">Responsive Web App</option>
                <option value="pwa">PWA</option>
                <option value="mobile">Mobile</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-muted">Tagline</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="One-sentence purpose"
                className="w-full rounded-lg border border-border bg-surface-2 px-2.5 py-1.5 text-xs text-text placeholder:text-faint focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-muted">Tech Stack</label>
              <input
                type="text"
                value={stack}
                onChange={(e) => setStack(e.target.value)}
                placeholder="Next.js · Tailwind · React"
                className="w-full rounded-lg border border-border bg-surface-2 px-2.5 py-1.5 text-xs text-text placeholder:text-faint focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-muted">
              Current UX Challenges (one per line)
            </label>
            <textarea
              rows={3}
              value={challengesRaw}
              onChange={(e) => setChallengesRaw(e.target.value)}
              placeholder="Dense inspector controls feel crowded&#10;New users hesitate on the blank canvas"
              className="w-full resize-none rounded-lg border border-border bg-surface-2 p-2 text-xs text-text placeholder:text-faint focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-muted">
              UX Goals (one per line)
            </label>
            <textarea
              rows={3}
              value={goalsRaw}
              onChange={(e) => setGoalsRaw(e.target.value)}
              placeholder="Zero-scroll desktop ergonomics&#10;Fast keyboard-first navigation"
              className="w-full resize-none rounded-lg border border-border bg-surface-2 p-2 text-xs text-text placeholder:text-faint focus:border-accent focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-muted">Accent:</span>
              {ACCENTS.map((hue) => (
                <button
                  key={hue}
                  type="button"
                  aria-label={`Select accent ${hue}`}
                  onClick={() => setAccentHue(hue)}
                  className={`h-5 w-5 rounded-full border-2 transition ${
                    accentHue === hue ? "scale-110 border-text" : "border-transparent opacity-70"
                  }`}
                  style={{ backgroundColor: hue }}
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={submitting || name.trim().length < 2}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink transition hover:bg-accent-strong disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{submitting ? "Adding..." : "Save App"}</span>
            </button>
          </div>

          {error && (
            <div className="rounded-lg border border-danger/40 bg-danger-soft px-3 py-2 text-xs text-danger">
              {error}
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
