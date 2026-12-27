"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AppWindow,
  FlaskConical,
  Library,
  MessageSquareQuote,
  Radar,
  Search,
  Settings,
} from "lucide-react";
import type {
  AppPlatform,
  EvaluationStatus,
  ProviderStatus,
  QaThread,
  ResearchFocus,
  WorkspaceData,
} from "@/lib/domain/types";
import { CommandPalette, type PaletteCommand } from "@/components/ui/command-palette";
import { AppsView } from "@/components/views/apps-view";
import { DiscoverView } from "@/components/views/discover-view";
import { LibraryView } from "@/components/views/library-view";
import { QaView } from "@/components/views/qa-view";
import { SandboxView } from "@/components/views/sandbox-view";
import { SettingsView } from "@/components/views/settings-view";

type NavSection = "discover" | "qa" | "library" | "sandbox" | "apps" | "settings";

interface UxScannerShellProps {
  version: string;
  initialWorkspace: WorkspaceData;
  initialProviderStatus: ProviderStatus;
}

const SECTION_META: Record<NavSection, { title: string; subtitle: string }> = {
  discover: {
    title: "UX Discovery Scanner",
    subtitle: "Scan emerging & battle-tested UX principles with inspectable research traces",
  },
  qa: {
    title: "Ask UX — Battle-Hardened Answers",
    subtitle: "Real-world UX verdicts backed by shipped products, tradeoffs, and WCAG rules",
  },
  library: {
    title: "UX Pattern Library",
    subtitle: "Evaluate, organize, and adopt proven UX principles across your apps",
  },
  sandbox: {
    title: "Sandbox Lab & Test Project Spawner",
    subtitle: "Feel A/B UX prototypes live, download runnable starter ZIPs, or scaffold locally",
  },
  apps: {
    title: "My App Portfolio",
    subtitle: "Give UX Scanner context about your own apps so findings stay concrete",
  },
  settings: {
    title: "Provider & Spawner Settings",
    subtitle: "Configure server-only Gemini / Tavily keys, model, and local sandbox root",
  },
};

export function UxScannerShell({
  version,
  initialWorkspace,
  initialProviderStatus,
}: UxScannerShellProps) {
  const [workspace, setWorkspace] = useState<WorkspaceData>(initialWorkspace);
  const [providerStatus, setProviderStatus] = useState<ProviderStatus>(initialProviderStatus);
  const [section, setSection] = useState<NavSection>("discover");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [selectedPatternId, setSelectedPatternId] = useState<string | null>(null);
  const [selectedSandboxId, setSelectedSandboxId] = useState<string | null>(null);
  const [spinningPatternId, setSpinningPatternId] = useState<string | null>(null);
  const [spinningQaId, setSpinningQaId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
    const res = await fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
    });
    const data = (await res.json()) as T & { error?: string };
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  async function handleRunScan(payload: {
    topic: string;
    focus: ResearchFocus;
    targetAppId?: string;
  }): Promise<string | null> {
    const data = await apiJson<{
      cycle: { id: string };
      newPatterns: unknown[];
      workspace: WorkspaceData;
    }>("/api/research/cycles", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setWorkspace(data.workspace);
    showToast(`UX scan complete — ${data.newPatterns.length} patterns added to your library.`);
    return data.cycle.id;
  }

  async function handleAskQuestion(payload: {
    question: string;
    targetAppId?: string;
    useWebGrounding: boolean;
  }): Promise<string | null> {
    const data = await apiJson<{ thread: { id: string }; workspace: WorkspaceData }>("/api/qa", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setWorkspace(data.workspace);
    showToast("Battle-hardened UX answer ready.");
    return data.thread.id;
  }

  async function handleDeleteThread(id: string) {
    const data = await apiJson<{ workspace: WorkspaceData }>(`/api/qa/${id}`, {
      method: "DELETE",
    });
    setWorkspace(data.workspace);
    showToast("Q&A thread removed.");
  }

  async function handlePromoteQaToPattern(thread: QaThread) {
    const data = await apiJson<{ pattern: { id: string }; workspace: WorkspaceData }>(
      "/api/patterns",
      {
        method: "POST",
        body: JSON.stringify({
          title: thread.question.slice(0, 88),
          tagline: thread.verdict.slice(0, 220),
          summary: thread.recommendedPattern,
          category: "interaction",
          maturity: "battle-tested",
          status: "evaluating",
          sourceQaId: thread.id,
          applicableAppIds: thread.targetAppId ? [thread.targetAppId] : [],
          tradeoffs: thread.tradeoffs,
          avoidWhen: thread.antiPatterns,
          implementationSteps: thread.implementationChecklist,
          accessibilityNotes: thread.accessibilityChecklist,
          realWorldExamples: thread.realWorldExamples,
          sourceUrls: thread.sources,
        }),
      },
    );
    setWorkspace(data.workspace);
    showToast("Saved Q&A answer to Pattern Library.");
  }

  async function handleUpdatePattern(
    id: string,
    patch: { status?: EvaluationStatus; notes?: string; applicableAppIds?: string[] },
  ) {
    const data = await apiJson<{ workspace: WorkspaceData }>(`/api/patterns/${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
    setWorkspace(data.workspace);
  }

  async function handleDeletePattern(id: string) {
    const data = await apiJson<{ workspace: WorkspaceData }>(`/api/patterns/${id}`, {
      method: "DELETE",
    });
    setWorkspace(data.workspace);
    showToast("Pattern deleted.");
  }

  async function handleSpinSandboxFromPattern(patternId: string) {
    const existing = workspace.patterns.find((p) => p.id === patternId);
    if (existing?.sandboxId && workspace.sandboxes.some((s) => s.id === existing.sandboxId)) {
      setSelectedSandboxId(existing.sandboxId);
      setSection("sandbox");
      return;
    }

    setSpinningPatternId(patternId);
    try {
      const data = await apiJson<{ sandbox: { id: string }; workspace: WorkspaceData }>(
        "/api/sandboxes/generate",
        {
          method: "POST",
          body: JSON.stringify({
            patternId,
            targetAppId: existing?.applicableAppIds[0],
          }),
        },
      );
      setWorkspace(data.workspace);
      setSelectedSandboxId(data.sandbox.id);
      setSection("sandbox");
      showToast("Live UX test sandbox spun up and ready to test.");
    } finally {
      setSpinningPatternId(null);
    }
  }

  async function handleSpinSandboxFromQa(qaId: string) {
    const existing = workspace.qaThreads.find((q) => q.id === qaId);
    if (
      existing?.linkedSandboxId &&
      workspace.sandboxes.some((s) => s.id === existing.linkedSandboxId)
    ) {
      setSelectedSandboxId(existing.linkedSandboxId);
      setSection("sandbox");
      return;
    }

    setSpinningQaId(qaId);
    try {
      const data = await apiJson<{ sandbox: { id: string }; workspace: WorkspaceData }>(
        "/api/sandboxes/generate",
        {
          method: "POST",
          body: JSON.stringify({ qaId, targetAppId: existing?.targetAppId }),
        },
      );
      setWorkspace(data.workspace);
      setSelectedSandboxId(data.sandbox.id);
      setSection("sandbox");
      showToast("Interactive UX sandbox created from Q&A answer.");
    } finally {
      setSpinningQaId(null);
    }
  }

  async function handleGenerateCustomSandbox(payload: {
    customPrompt: string;
    targetAppId?: string;
  }): Promise<string | null> {
    const data = await apiJson<{ sandbox: { id: string }; workspace: WorkspaceData }>(
      "/api/sandboxes/generate",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
    setWorkspace(data.workspace);
    setSelectedSandboxId(data.sandbox.id);
    showToast("Custom interactive UX sandbox ready.");
    return data.sandbox.id;
  }

  async function handleSaveSandboxHtml(id: string, html: string) {
    const data = await apiJson<{ workspace: WorkspaceData }>(`/api/sandboxes/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ html }),
    });
    setWorkspace(data.workspace);
    showToast("Sandbox code saved.");
  }

  async function handleDeleteSandbox(id: string) {
    const data = await apiJson<{ workspace: WorkspaceData }>(`/api/sandboxes/${id}`, {
      method: "DELETE",
    });
    setWorkspace(data.workspace);
    showToast("Sandbox removed.");
  }

  async function handleScaffoldLocal(id: string) {
    const data = await apiJson<{
      projectDir: string;
      filesWritten: string[];
      workspace: WorkspaceData;
    }>(`/api/sandboxes/${id}/scaffold`, {
      method: "POST",
      body: JSON.stringify({}),
    });
    setWorkspace(data.workspace);
    showToast(`Scaffolded standalone test project to ${data.projectDir}`);
    return { projectDir: data.projectDir, filesWritten: data.filesWritten };
  }

  async function handleCreateApp(payload: {
    name: string;
    tagline: string;
    platform: AppPlatform;
    stack: string;
    currentUxChallenges: string[];
    uxGoals: string[];
    accentHue: string;
  }) {
    const data = await apiJson<{ workspace: WorkspaceData }>("/api/apps", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setWorkspace(data.workspace);
    showToast(`Added "${payload.name}" to your UX portfolio.`);
  }

  async function handleDeleteApp(id: string) {
    const data = await apiJson<{ workspace: WorkspaceData }>(`/api/apps/${id}`, {
      method: "DELETE",
    });
    setWorkspace(data.workspace);
    showToast("App removed from portfolio.");
  }

  async function handleSaveSettings(payload: {
    geminiModel?: string;
    sandboxRootDir?: string;
    defaultFocus?: ResearchFocus;
    geminiApiKey?: string | null;
    tavilyApiKey?: string | null;
  }) {
    const data = await apiJson<{ workspace: WorkspaceData; providerStatus: ProviderStatus }>(
      "/api/settings",
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
    );
    setWorkspace(data.workspace);
    setProviderStatus(data.providerStatus);
  }

  const paletteCommands: PaletteCommand[] = useMemo(() => {
    const navItems: PaletteCommand[] = [
      {
        id: "nav-discover",
        label: "Open UX Discovery Scanner",
        group: "Navigate",
        shortcut: "1",
        onSelect: () => setSection("discover"),
      },
      {
        id: "nav-qa",
        label: "Open Ask UX (Battle-Hardened Q&A)",
        group: "Navigate",
        shortcut: "2",
        onSelect: () => setSection("qa"),
      },
      {
        id: "nav-library",
        label: "Open UX Pattern Library",
        group: "Navigate",
        shortcut: "3",
        onSelect: () => setSection("library"),
      },
      {
        id: "nav-sandbox",
        label: "Open Sandbox Lab & Test Project Spawner",
        group: "Navigate",
        shortcut: "4",
        onSelect: () => setSection("sandbox"),
      },
      {
        id: "nav-apps",
        label: "Manage My App Portfolio",
        group: "Navigate",
        onSelect: () => setSection("apps"),
      },
      {
        id: "nav-settings",
        label: "Configure API Keys & Spawner Settings",
        group: "Navigate",
        onSelect: () => setSection("settings"),
      },
    ];

    const patternCmds: PaletteCommand[] = workspace.patterns.map((p) => ({
      id: `pat-${p.id}`,
      label: p.title,
      group: "Pattern",
      keywords: `${p.category} ${p.maturity} ${p.tagline}`,
      onSelect: () => {
        setSelectedPatternId(p.id);
        setSection("library");
      },
    }));

    const sandboxCmds: PaletteCommand[] = workspace.sandboxes.map((s) => ({
      id: `sbx-${s.id}`,
      label: `Test Sandbox: ${s.title}`,
      group: "Sandbox Lab",
      keywords: s.subtitle,
      onSelect: () => {
        setSelectedSandboxId(s.id);
        setSection("sandbox");
      },
    }));

    return [...navItems, ...sandboxCmds, ...patternCmds];
  }, [workspace.patterns, workspace.sandboxes]);

  const adoptCount = workspace.patterns.filter((p) => p.status === "adopt").length;

  const navButtons: Array<{
    id: NavSection;
    label: string;
    icon: typeof Radar;
    count?: number;
  }> = [
    { id: "discover", label: "Discover", icon: Radar, count: workspace.cycles.length },
    { id: "qa", label: "Ask UX", icon: MessageSquareQuote, count: workspace.qaThreads.length },
    { id: "library", label: "Pattern Library", icon: Library, count: workspace.patterns.length },
    { id: "sandbox", label: "Sandbox Lab", icon: FlaskConical, count: workspace.sandboxes.length },
    { id: "apps", label: "My Apps", icon: AppWindow, count: workspace.apps.length },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="studio-bg flex h-dvh w-screen overflow-hidden bg-bg text-text">
      {/* Left Studio Rail */}
      <aside className="flex w-[232px] shrink-0 flex-col justify-between border-r border-border bg-surface/95 p-3">
        <div>
          {/* Brand Header */}
          <div className="flex items-center justify-between px-2 py-1.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent/40 bg-accent-soft text-accent shadow-sm">
                <Radar className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-bold tracking-tight text-text">UX Scanner</div>
                <div className="font-mono text-[10px] text-faint">v{version} · Local Studio</div>
              </div>
            </div>
          </div>

          {/* Command Palette Trigger */}
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="mt-3 flex w-full items-center justify-between rounded-lg border border-border bg-surface-2 px-2.5 py-2 text-xs text-muted transition hover:border-border-strong hover:text-text"
          >
            <span className="inline-flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-accent" />
              <span>Quick jump...</span>
            </span>
            <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-faint">
              Ctrl K
            </kbd>
          </button>

          {/* Navigation */}
          <nav className="mt-4 space-y-1" aria-label="Primary navigation">
            {navButtons.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition ${
                    active
                      ? "border border-accent/40 bg-accent-soft text-text"
                      : "border border-transparent text-muted hover:bg-surface-2 hover:text-text"
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className={`h-4 w-4 ${active ? "text-accent" : "text-muted"}`} />
                    <span>{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                        active ? "bg-accent/20 text-accent" : "bg-surface-2 text-faint"
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Status Footer */}
        <div className="space-y-2 border-t border-border pt-3">
          <div className="grid grid-cols-2 gap-1.5 text-center">
            <div className="rounded-lg border border-border bg-surface-2/60 p-2">
              <div className="font-mono text-sm font-semibold text-accent">{adoptCount}</div>
              <div className="text-[10px] text-faint">Adopted</div>
            </div>
            <div className="rounded-lg border border-border bg-surface-2/60 p-2">
              <div className="font-mono text-sm font-semibold text-violet">
                {workspace.sandboxes.length}
              </div>
              <div className="text-[10px] text-faint">Sandboxes</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSection("settings")}
            className="flex w-full items-center justify-between rounded-lg border border-border bg-surface-2/70 px-2.5 py-2 text-left text-[11px] transition hover:border-border-strong"
          >
            <span className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  providerStatus.geminiConfigured ? "bg-accent" : "bg-warning"
                }`}
              />
              <span className="text-muted">
                {providerStatus.geminiConfigured ? "Gemini Live" : "Offline Demo"}
              </span>
            </span>
            <span className="font-mono text-[10px] text-faint">
              {providerStatus.geminiConfigured ? "Grounded" : "Add Key →"}
            </span>
          </button>
        </div>
      </aside>

      {/* Main Viewport-Locked Workspace */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex shrink-0 items-center justify-between border-b border-border bg-surface/75 px-5 py-3 backdrop-blur-xs">
          <div>
            <h1 className="text-sm font-semibold text-text">{SECTION_META[section].title}</h1>
            <p className="text-[11px] text-muted">{SECTION_META[section].subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            {section !== "qa" && (
              <button
                type="button"
                onClick={() => setSection("qa")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-3 py-1.5 text-xs font-medium text-text transition hover:border-accent/50"
              >
                <MessageSquareQuote className="h-3.5 w-3.5 text-accent" />
                <span>Ask UX</span>
              </button>
            )}
            {section !== "sandbox" && (
              <button
                type="button"
                onClick={() => setSection("sandbox")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet/45 bg-violet-soft px-3 py-1.5 text-xs font-medium text-violet transition hover:bg-violet/25"
              >
                <FlaskConical className="h-3.5 w-3.5" />
                <span>Sandbox Lab</span>
              </button>
            )}
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-hidden">
          {section === "discover" && (
            <DiscoverView
              cycles={workspace.cycles}
              patterns={workspace.patterns}
              apps={workspace.apps}
              providerStatus={providerStatus}
              onRunScan={handleRunScan}
              onOpenPattern={(id) => {
                setSelectedPatternId(id);
                setSection("library");
              }}
              onSpinSandboxFromPattern={handleSpinSandboxFromPattern}
              spinningPatternId={spinningPatternId}
            />
          )}

          {section === "qa" && (
            <QaView
              threads={workspace.qaThreads}
              apps={workspace.apps}
              providerStatus={providerStatus}
              onAskQuestion={handleAskQuestion}
              onDeleteThread={handleDeleteThread}
              onPromoteToPattern={handlePromoteQaToPattern}
              onSpinSandboxFromQa={handleSpinSandboxFromQa}
              spinningQaId={spinningQaId}
            />
          )}

          {section === "library" && (
            <LibraryView
              patterns={workspace.patterns}
              apps={workspace.apps}
              initialSelectedPatternId={selectedPatternId}
              onUpdatePattern={handleUpdatePattern}
              onDeletePattern={handleDeletePattern}
              onSpinSandboxFromPattern={handleSpinSandboxFromPattern}
              spinningPatternId={spinningPatternId}
            />
          )}

          {section === "sandbox" && (
            <SandboxView
              sandboxes={workspace.sandboxes}
              apps={workspace.apps}
              providerStatus={providerStatus}
              selectedSandboxId={selectedSandboxId}
              onSelectSandbox={setSelectedSandboxId}
              onGenerateCustomSandbox={handleGenerateCustomSandbox}
              onSaveSandboxHtml={handleSaveSandboxHtml}
              onDeleteSandbox={handleDeleteSandbox}
              onScaffoldLocal={handleScaffoldLocal}
            />
          )}

          {section === "apps" && (
            <AppsView
              apps={workspace.apps}
              patterns={workspace.patterns}
              onCreateApp={handleCreateApp}
              onDeleteApp={handleDeleteApp}
            />
          )}

          {section === "settings" && (
            <SettingsView
              settings={workspace.settings}
              providerStatus={providerStatus}
              onSaveSettings={handleSaveSettings}
            />
          )}
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        commands={paletteCommands}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 rounded-xl border border-accent/45 bg-surface-2 px-4 py-2.5 text-xs font-medium text-text shadow-2xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
