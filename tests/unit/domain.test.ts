import { describe, expect, it } from "vitest";
import { buildPatternAgentBrief, buildQaAgentBrief } from "@/lib/domain/brief";
import { createSeedWorkspace } from "@/lib/domain/seed";
import { buildStarterProjectFiles } from "@/lib/domain/starter-project";
import { slugify, workspaceDataSchema } from "@/lib/domain/types";
import { createZipBuffer } from "@/lib/domain/zip";

describe("UX Scanner domain & export builders", () => {
  it("produces a schema-valid seed workspace with patterns, sandboxes, QA, and cycles", () => {
    const seed = createSeedWorkspace();
    const parsed = workspaceDataSchema.parse(seed);

    expect(parsed.apps.length).toBeGreaterThanOrEqual(2);
    expect(parsed.patterns.length).toBeGreaterThanOrEqual(5);
    expect(parsed.sandboxes.length).toBeGreaterThanOrEqual(4);
    expect(parsed.qaThreads.length).toBeGreaterThanOrEqual(2);
    expect(parsed.cycles.length).toBe(1);
  });

  it("formats agent briefs cleanly for patterns and Q&A threads", () => {
    const seed = createSeedWorkspace();
    const patternBrief = buildPatternAgentBrief(seed.patterns[0], seed.apps[0]);
    expect(patternBrief).toContain(seed.patterns[0].title);
    expect(patternBrief).toContain(seed.apps[0].name);
    expect(patternBrief).toContain("## Accessibility & Keyboard Verification");

    const qaBrief = buildQaAgentBrief(seed.qaThreads[0], seed.apps[0]);
    expect(qaBrief).toContain("## Verdict");
    expect(qaBrief).toContain("## Anti-Patterns to Avoid");
  });

  it("builds a complete runnable Vite + React starter project and valid ZIP archive", () => {
    const seed = createSeedWorkspace();
    const sandbox = seed.sandboxes[0];
    const files = buildStarterProjectFiles(sandbox);
    const paths = files.map((f) => f.relativePath);

    expect(paths).toContain("package.json");
    expect(paths).toContain("src/App.tsx");
    expect(paths).toContain("public/prototype.html");
    expect(paths).toContain("UX-BRIEF.md");

    const zip = createZipBuffer(
      files.map((f) => ({ path: `ux-test-${sandbox.slug}/${f.relativePath}`, content: f.content })),
    );
    // Verify PK\x03\x04 local file header magic bytes and PK\x05\x06 EOCD signature near end
    expect(zip[0]).toBe(0x50);
    expect(zip[1]).toBe(0x4b);
    expect(zip[2]).toBe(0x03);
    expect(zip[3]).toBe(0x04);
    const eocdOffset = zip.length - 22;
    expect(zip[eocdOffset]).toBe(0x50);
    expect(zip[eocdOffset + 1]).toBe(0x4b);
    expect(zip[eocdOffset + 2]).toBe(0x05);
    expect(zip[eocdOffset + 3]).toBe(0x06);
  });

  it("slugifies titles safely", () => {
    expect(slugify("Inline Two-Step Confirmation (2026)!")).toBe(
      "inline-two-step-confirmation-2026",
    );
    expect(slugify("!!!")).toBe("ux-sandbox");
  });
});
