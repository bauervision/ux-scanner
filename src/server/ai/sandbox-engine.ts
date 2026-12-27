import "server-only";

import crypto from "node:crypto";
import { z } from "zod";
import { buildPatternAgentBrief, buildQaAgentBrief } from "@/lib/domain/brief";
import {
  slugify,
  type PortfolioApp,
  type QaThread,
  type UxPattern,
  type UxSandbox,
} from "@/lib/domain/types";
import { resolveProviderCredentials } from "@/server/config/providers";
import { generateStructuredJson } from "@/server/ai/gemini";

const generatedSandboxSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  principleSummary: z.string(),
  checklist: z.array(z.string()).min(2),
  html: z.string().min(100),
});

export interface GenerateSandboxInput {
  pattern?: UxPattern;
  qaThread?: QaThread;
  customPrompt?: string;
  targetApp?: PortfolioApp;
  geminiModel?: string;
}

export async function generateInteractiveSandbox(input: GenerateSandboxInput): Promise<UxSandbox> {
  const creds = resolveProviderCredentials(input.geminiModel);
  const nowIso = new Date().toISOString();
  const id = `sbx_${crypto.randomUUID().slice(0, 8)}`;

  const topicTitle =
    input.pattern?.title ||
    (input.qaThread ? `UX Prototype: ${input.qaThread.question.slice(0, 48)}` : null) ||
    input.customPrompt?.slice(0, 56) ||
    "Interactive UX Prototype";

  const agentBrief = input.pattern
    ? buildPatternAgentBrief(input.pattern, input.targetApp)
    : input.qaThread
      ? buildQaAgentBrief(input.qaThread, input.targetApp)
      : `# UX Test Brief: ${topicTitle}\n\n${input.customPrompt ?? ""}`;

  if (!creds.geminiApiKey) {
    return buildFallbackSandbox({
      id,
      title: topicTitle,
      pattern: input.pattern,
      qaThread: input.qaThread,
      customPrompt: input.customPrompt,
      targetApp: input.targetApp,
      agentBrief,
      nowIso,
    });
  }

  const contextLines: string[] = [];
  if (input.pattern) {
    contextLines.push(
      `UX Pattern: ${input.pattern.title}`,
      `Tagline: ${input.pattern.tagline}`,
      `Summary: ${input.pattern.summary}`,
      `Implementation Steps: ${input.pattern.implementationSteps.join("; ")}`,
      `Real-World Examples: ${input.pattern.realWorldExamples.map((e) => `${e.product}: ${e.howTheyUseIt}`).join(" | ")}`,
    );
  }
  if (input.qaThread) {
    contextLines.push(
      `UX Question: ${input.qaThread.question}`,
      `Verdict: ${input.qaThread.verdict}`,
      `Recommended Pattern: ${input.qaThread.recommendedPattern}`,
      `Checklist: ${input.qaThread.implementationChecklist.join("; ")}`,
    );
  }
  if (input.customPrompt) {
    contextLines.push(`Custom Prototype Request: ${input.customPrompt}`);
  }
  if (input.targetApp) {
    contextLines.push(`Target App Context: ${input.targetApp.name} (${input.targetApp.tagline})`);
  }

  try {
    const generated = await generateStructuredJson(
      { apiKey: creds.geminiApiKey, model: creds.geminiModel },
      `You are an elite Frontend Design Engineer building a self-contained interactive UX A/B test prototype.
Return ONLY valid JSON:
{
  "title": "Short prototype title",
  "subtitle": "One-line comparison subtitle",
  "principleSummary": "1-2 sentences summarizing what the user should feel when testing",
  "checklist": ["Concrete thing to click/test #1", "Concrete thing #2", "Concrete thing #3"],
  "html": "COMPLETE standalone <!doctype html> document"
}
Rules for the HTML:
1. Must be 100% self-contained with inline <style> and <script> — ZERO external CDNs, fonts, or images.
2. Sleek dark UI matching #0b0e14 background, #121722 cards, #252f42 borders, #e8ecf4 text, #34d399 emerald accent, #f87171 danger accent.
3. MUST include an interactive A/B segmented toggle at the top: "After: [UX Principle]" vs. "Before: Conventional UX", where BOTH modes are genuinely clickable and interactive so the user can feel the difference immediately.
4. Include a Reset button and live interaction feedback (status badge, undo toast, metrics, or event log).
5. Fit cleanly inside 720px width and desktop/tablet/mobile viewports without horizontal overflow.`,
      contextLines.join("\n"),
      generatedSandboxSchema,
      0.35,
    );

    return {
      id,
      slug: slugify(generated.title),
      title: generated.title,
      subtitle: generated.subtitle,
      principleSummary: generated.principleSummary,
      sourcePatternId: input.pattern?.id,
      sourceQaId: input.qaThread?.id,
      targetAppId: input.targetApp?.id,
      mode: "live-ai",
      html: generated.html,
      agentBrief,
      checklist: generated.checklist,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  } catch {
    return buildFallbackSandbox({
      id,
      title: topicTitle,
      pattern: input.pattern,
      qaThread: input.qaThread,
      customPrompt: input.customPrompt,
      targetApp: input.targetApp,
      agentBrief,
      nowIso,
    });
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildFallbackSandbox(params: {
  id: string;
  title: string;
  pattern?: UxPattern;
  qaThread?: QaThread;
  customPrompt?: string;
  targetApp?: PortfolioApp;
  agentBrief: string;
  nowIso: string;
}): UxSandbox {
  const safeTitle = escapeHtml(params.title);
  const summary =
    params.pattern?.tagline ||
    params.qaThread?.verdict ||
    params.customPrompt ||
    "Interactive A/B UX test harness.";
  const safeSummary = escapeHtml(summary);
  const steps = params.pattern?.implementationSteps.slice(0, 4) ||
    params.qaThread?.implementationChecklist.slice(0, 4) || [
      "Compare spatial clarity and pointer travel between After and Before modes",
      "Verify keyboard flow (Tab, Enter, Escape)",
      "Check desktop and mobile viewports",
    ];

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${safeTitle}</title>
<style>
  :root {
    color-scheme: dark;
    --bg: #0b0e14; --surface: #121722; --surface-2: #19202e; --border: #252f42;
    --text: #e8ecf4; --muted: #8b96ad; --accent: #34d399; --danger: #f87171;
  }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--text); padding: 20px; }
  .shell { max-width: 720px; margin: 0 auto; }
  .head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 16px; flex-wrap: wrap; }
  h1 { margin: 0; font-size: 16px; }
  p.sub { margin: 4px 0 0; font-size: 12px; color: var(--muted); max-width: 440px; line-height: 1.5; }
  .seg { display: inline-flex; background: var(--surface); border: 1px solid var(--border); border-radius: 9px; padding: 3px; gap: 3px; }
  .seg button { border: 0; background: transparent; color: var(--muted); padding: 6px 12px; border-radius: 6px; font-size: 12px; cursor: pointer; }
  .seg button.active { background: rgba(52,211,153,0.16); color: #6ee7b7; }
  .seg button.bad.active { background: rgba(248,113,113,0.16); color: #fca5a5; }
  .panel { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 16px; }
  .row { display: flex; justify-content: space-between; align-items: center; padding: 10px 12px; border-radius: 8px; background: var(--surface-2); margin-top: 8px; gap: 10px; }
  .btn { border: 1px solid var(--border); background: #222b3d; color: var(--text); padding: 6px 12px; border-radius: 7px; font-size: 12px; cursor: pointer; }
  .btn-ok { border-color: rgba(52,211,153,0.45); background: rgba(52,211,153,0.16); color: #6ee7b7; }
  .status { margin-top: 12px; font-size: 12px; color: var(--muted); padding: 10px 12px; border-radius: 8px; border: 1px dashed var(--border); }
</style>
</head>
<body>
<div class="shell">
  <div class="head">
    <div>
      <h1>${safeTitle}</h1>
      <p class="sub">${safeSummary}</p>
    </div>
    <div class="seg">
      <button id="b-new" class="active" onclick="setMode('new')">After: Upgraded UX</button>
      <button id="b-old" class="bad" onclick="setMode('old')">Before: Conventional</button>
    </div>
  </div>
  <div class="panel" id="canvas"></div>
  <div class="status" id="log">Ready. Interact with the controls above or edit the live HTML code in Sandbox Lab to iterate.</div>
</div>
<script>
let mode = 'new';
let applied = 0;
function setMode(next) {
  mode = next;
  document.getElementById('b-new').classList.toggle('active', mode === 'new');
  document.getElementById('b-old').classList.toggle('active', mode === 'old');
  render();
}
function trigger(label) {
  if (mode === 'old') {
    document.getElementById('log').textContent = 'Conventional mode: waiting 900ms with blocking state for "' + label + '"...';
    setTimeout(() => {
      applied++;
      document.getElementById('log').textContent = 'Completed "' + label + '" after blocking delay (total actions: ' + applied + ').';
    }, 900);
  } else {
    applied++;
    document.getElementById('log').textContent = 'Upgraded UX mode: applied "' + label + '" in 0ms with reversible state (total actions: ' + applied + ').';
  }
}
function render() {
  const items = ${JSON.stringify(steps)};
  document.getElementById('canvas').innerHTML =
    '<div style="font-size:12px;color:' + (mode === 'new' ? '#6ee7b7' : '#fca5a5') + ';margin-bottom:8px;font-weight:600;">'
    + (mode === 'new' ? 'Upgraded UX Variant — Immediate Feedback & Contextual Clarity' : 'Conventional Variant — High-Latency / High-Friction Baseline')
    + '</div>'
    + items.map((step, i) => '<div class="row"><span style="font-size:13px;">' + step + '</span><button class="btn ' + (mode === 'new' ? 'btn-ok' : '') + '" onclick="trigger(\\'Step ' + (i + 1) + '\\')">Test Step ' + (i + 1) + '</button></div>').join('');
}
render();
</script>
</body>
</html>`;

  return {
    id: params.id,
    slug: slugify(params.title),
    title: params.title,
    subtitle:
      "Interactive A/B UX test harness (add GEMINI_API_KEY for bespoke AI-generated prototypes)",
    principleSummary: summary,
    sourcePatternId: params.pattern?.id,
    sourceQaId: params.qaThread?.id,
    targetAppId: params.targetApp?.id,
    mode: "curated",
    html,
    agentBrief: params.agentBrief,
    checklist: steps,
    createdAt: params.nowIso,
    updatedAt: params.nowIso,
  };
}
