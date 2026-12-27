import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_GEMINI_MODEL, normalizeGeminiModel } from "@/lib/domain/models";
import { askBattleHardenedUx } from "@/server/ai/qa-engine";
import { runUxResearchCycle } from "@/server/ai/research-engine";
import { generateInteractiveSandbox } from "@/server/ai/sandbox-engine";
import { scaffoldSandboxProject } from "@/server/scaffold/local-scaffold";
import { loadWorkspace, mutateWorkspace } from "@/server/store/db";

describe("UX Scanner local store, offline AI engines, and local project scaffolder", () => {
  let tempDataDir: string;
  let tempSandboxRoot: string;
  const origDataDir = process.env.UX_SCANNER_DATA_DIR;
  const origGemini = process.env.GEMINI_API_KEY;
  const origTavily = process.env.TAVILY_API_KEY;

  beforeEach(() => {
    tempDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "ux-scanner-data-"));
    tempSandboxRoot = fs.mkdtempSync(path.join(os.tmpdir(), "ux-scanner-sbx-"));
    process.env.UX_SCANNER_DATA_DIR = tempDataDir;
    delete process.env.GEMINI_API_KEY;
    delete process.env.TAVILY_API_KEY;
  });

  afterEach(() => {
    if (origDataDir === undefined) delete process.env.UX_SCANNER_DATA_DIR;
    else process.env.UX_SCANNER_DATA_DIR = origDataDir;
    if (origGemini === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = origGemini;
    if (origTavily === undefined) delete process.env.TAVILY_API_KEY;
    else process.env.TAVILY_API_KEY = origTavily;
    fs.rmSync(tempDataDir, { recursive: true, force: true });
    fs.rmSync(tempSandboxRoot, { recursive: true, force: true });
  });

  it("initializes and persists workspace mutations atomically on disk", () => {
    const initial = loadWorkspace();
    expect(initial.patterns.length).toBeGreaterThan(0);

    const targetId = initial.patterns[0].id;
    mutateWorkspace((draft) => {
      const p = draft.patterns.find((x) => x.id === targetId);
      if (p) p.notes = "Verified in unit test";
    });

    const reloaded = loadWorkspace();
    expect(reloaded.patterns.find((x) => x.id === targetId)?.notes).toBe("Verified in unit test");
  });

  it("runs offline demo research scan, Ask UX, and sandbox generation without external keys", async () => {
    const ws = loadWorkspace();
    const scan = await runUxResearchCycle({
      topic: "Inline toolbar filters for high-density workspaces",
      focus: "both",
      targetApp: ws.apps[0],
    });
    expect(scan.cycle.mode).toBe("demo-offline");
    expect(scan.cycle.trace.length).toBe(4);
    expect(scan.newPatterns.length).toBe(1);

    const qa = await askBattleHardenedUx({
      question: "Should we use inline confirmation or modals for deleting items?",
      targetApp: ws.apps[0],
      useWebGrounding: true,
      existingPatterns: ws.patterns,
    });
    expect(qa.mode).toBe("demo-offline");
    expect(qa.realWorldExamples.length).toBeGreaterThan(0);

    const sandbox = await generateInteractiveSandbox({
      pattern: scan.newPatterns[0],
      targetApp: ws.apps[0],
    });
    expect(sandbox.html).toContain("<!doctype html>");
    expect(sandbox.checklist.length).toBeGreaterThanOrEqual(2);
  });

  it("scaffolds a standalone runnable project outside the repo and blocks writing inside the repo", () => {
    const ws = loadWorkspace();
    const sandbox = ws.sandboxes[0];

    expect(() => scaffoldSandboxProject(sandbox, process.cwd())).toThrow(
      /must be outside the UX Scanner repository/i,
    );

    const result = scaffoldSandboxProject(sandbox, tempSandboxRoot);
    expect(result.filesWritten).toContain("package.json");
    expect(result.filesWritten).toContain("src/App.tsx");
    expect(fs.existsSync(path.join(result.projectDir, "UX-BRIEF.md"))).toBe(true);
  });

  it("auto-migrates deprecated gemini-2.5-flash to gemini-3.5-flash-lite", () => {
    expect(normalizeGeminiModel("gemini-2.5-flash")).toBe(DEFAULT_GEMINI_MODEL);
    expect(normalizeGeminiModel("models/gemini-2.5-flash")).toBe(DEFAULT_GEMINI_MODEL);
    expect(normalizeGeminiModel("gemini-3.5-pro")).toBe("gemini-3.5-pro");

    const ws = loadWorkspace();
    ws.settings.geminiModel = "gemini-2.5-flash";
    fs.writeFileSync(path.join(tempDataDir, "workspace.json"), JSON.stringify(ws), "utf8");

    const migrated = loadWorkspace();
    expect(migrated.settings.geminiModel).toBe(DEFAULT_GEMINI_MODEL);
  });
});
