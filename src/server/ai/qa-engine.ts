import "server-only";

import crypto from "node:crypto";
import { z } from "zod";
import {
  realWorldExampleSchema,
  type PortfolioApp,
  type QaThread,
  type UxPattern,
} from "@/lib/domain/types";
import { resolveProviderCredentials } from "@/server/config/providers";
import { generateStructuredJson, runGroundedWebSearch, searchTavily } from "@/server/ai/gemini";

const qaResponseSchema = z.object({
  verdict: z.string(),
  recommendedPattern: z.string(),
  realWorldExamples: z.array(realWorldExampleSchema).min(1),
  tradeoffs: z.array(z.string()),
  antiPatterns: z.array(z.string()),
  implementationChecklist: z.array(z.string()),
  accessibilityChecklist: z.array(z.string()),
  sources: z
    .array(z.object({ title: z.string(), url: z.string() }))
    .optional()
    .default([]),
});

export interface AskUxInput {
  question: string;
  targetApp?: PortfolioApp;
  useWebGrounding: boolean;
  existingPatterns: UxPattern[];
  geminiModel?: string;
}

export async function askBattleHardenedUx(input: AskUxInput): Promise<QaThread> {
  const creds = resolveProviderCredentials(input.geminiModel);
  const nowIso = new Date().toISOString();
  const id = `qa_${crypto.randomUUID().slice(0, 8)}`;

  if (!creds.geminiApiKey) {
    return buildOfflineQaAnswer(id, input, nowIso);
  }

  const geminiCreds = { apiKey: creds.geminiApiKey, model: creds.geminiModel };
  const appContext = input.targetApp
    ? `User's Target App: ${input.targetApp.name} (${input.targetApp.platform}, ${input.targetApp.stack}). Challenges: ${input.targetApp.currentUxChallenges.join("; ") || "None"}. Goals: ${input.targetApp.uxGoals.join("; ") || "None"}.`
    : "General modern web/desktop product context.";

  let webEvidence = "";
  const verifiedSources: Array<{ title: string; url: string }> = [];
  const seenUrls = new Set<string>();

  if (input.useWebGrounding) {
    const grounded = await runGroundedWebSearch(
      geminiCreds,
      "You are a battle-hardened Staff Product Designer & UX Engineer. Search for real-world product patterns, usability research (NN/g, Baymard, Apple HIG, Material 3, WCAG), and engineering writeups from top apps (Linear, Stripe, Figma, Vercel, Notion, Raycast, Apple, Arc) that answer this UX question.",
      `Question: ${input.question}\n${appContext}\nFind specific real-world product examples, edge cases, and proven usability guidance.`,
    );
    webEvidence = grounded.text;
    for (const s of grounded.sources) {
      if (!seenUrls.has(s.url)) {
        seenUrls.add(s.url);
        verifiedSources.push(s);
      }
    }

    if (creds.tavilyApiKey) {
      const tavilyHits = await searchTavily(
        `${input.question} UX pattern real world examples`,
        creds.tavilyApiKey,
      );
      for (const hit of tavilyHits) {
        if (!seenUrls.has(hit.url)) {
          seenUrls.add(hit.url);
          verifiedSources.push({ title: hit.title, url: hit.url });
        }
      }
      if (tavilyHits.length > 0) {
        webEvidence += `\n\nTavily Snippets:\n${tavilyHits.map((h) => `- ${h.title} (${h.url}): ${h.content}`).join("\n")}`;
      }
    }
  }

  const structured = await generateStructuredJson(
    geminiCreds,
    `You are a battle-hardened Principal UX Architect answering a product builder's question with direct, opinionated, real-world UX wisdom (zero generic textbook fluff).
Return ONLY valid JSON matching:
{
  "verdict": "Direct, decisive 2-sentence answer to the question",
  "recommendedPattern": "Concrete interaction mechanics, layout behavior, and state transitions",
  "realWorldExamples": [
    {"product": "Product Name", "howTheyUseIt": "Exact detail of what they ship", "whyItWorks": "Concrete UX payoff", "url": "optional real URL"}
  ],
  "tradeoffs": ["Real tradeoff or constraint"],
  "antiPatterns": ["Specific mistake to avoid and why"],
  "implementationChecklist": ["Actionable engineering/UI requirement"],
  "accessibilityChecklist": ["Specific keyboard, focus, ARIA, or contrast requirement"],
  "sources": [{"title": "...", "url": "..."}]
}
Include 2-4 specific real-world product examples. Only include URLs that come from the verified source list or official product homepages.`,
    `UX Question: ${input.question}
${appContext}
${webEvidence ? `\nLive Grounded Research Notes:\n${webEvidence}` : ""}
${verifiedSources.length > 0 ? `\nVerified Source URLs:\n${verifiedSources.map((s) => `- ${s.title}: ${s.url}`).join("\n")}` : ""}`,
    qaResponseSchema,
    0.25,
  );

  const mergedSources = [
    ...verifiedSources,
    ...structured.sources.filter((s) => /^https?:\/\//i.test(s.url) && !seenUrls.has(s.url)),
  ].slice(0, 8);

  return {
    id,
    question: input.question.trim(),
    targetAppId: input.targetApp?.id,
    mode: "live",
    modelUsed: creds.geminiModel,
    usedWebGrounding: input.useWebGrounding,
    verdict: structured.verdict,
    recommendedPattern: structured.recommendedPattern,
    realWorldExamples: structured.realWorldExamples,
    tradeoffs: structured.tradeoffs,
    antiPatterns: structured.antiPatterns,
    implementationChecklist: structured.implementationChecklist,
    accessibilityChecklist: structured.accessibilityChecklist,
    sources: mergedSources,
    createdAt: nowIso,
  };
}

function buildOfflineQaAnswer(id: string, input: AskUxInput, nowIso: string): QaThread {
  const qLower = input.question.toLowerCase();
  const matched = input.existingPatterns.find((p) => {
    const hay = `${p.title} ${p.tagline} ${p.summary} ${p.category}`.toLowerCase();
    return qLower
      .split(/\s+/)
      .filter((w) => w.length > 3)
      .some((w) => hay.includes(w));
  });

  if (matched) {
    return {
      id,
      question: input.question.trim(),
      targetAppId: input.targetApp?.id,
      mode: "demo-offline",
      modelUsed: "Offline Library Match (Add GEMINI_API_KEY for live Q&A)",
      usedWebGrounding: false,
      verdict: `${matched.tagline} (Matched from your local UX Pattern Library — add GEMINI_API_KEY in Settings for live web-grounded answers.)`,
      recommendedPattern: matched.summary,
      realWorldExamples: matched.realWorldExamples,
      tradeoffs: matched.tradeoffs,
      antiPatterns:
        matched.avoidWhen.length > 0
          ? matched.avoidWhen
          : ["Avoid adding friction that doesn't match the action's blast radius."],
      implementationChecklist: matched.implementationSteps,
      accessibilityChecklist: matched.accessibilityNotes,
      sources: matched.sourceUrls,
      linkedPatternId: matched.id,
      linkedSandboxId: matched.sandboxId,
      createdAt: nowIso,
    };
  }

  return {
    id,
    question: input.question.trim(),
    targetAppId: input.targetApp?.id,
    mode: "demo-offline",
    modelUsed: "Offline Heuristic Baseline (Add GEMINI_API_KEY for live Q&A)",
    usedWebGrounding: false,
    verdict:
      "Lead with spatial continuity, immediate feedback under 100ms, and progressive disclosure — keep the 80% path zero-friction and make recovery effortless. Add a GEMINI_API_KEY in Settings to get bespoke, web-grounded answers with live case studies for this exact question.",
    recommendedPattern:
      "Anchor state changes directly where the user's cursor and gaze already are. Use optimistic updates + Undo for reversible actions, inline two-step confirmation for localized destructive edits, and inspectable previews for multi-step or AI-driven mutations.",
    realWorldExamples: [
      {
        product: "Linear",
        howTheyUseIt:
          "Sub-50ms local-first mutations, Cmd+K action routing, and zero blocking confirmation dialogs.",
        whyItWorks:
          "Makes high-frequency workflows feel effortless while keeping visual noise minimal.",
        url: "https://linear.app",
      },
      {
        product: "Stripe",
        howTheyUseIt:
          "Clear smart defaults, inline validation on blur, and progressive disclosure for power settings.",
        whyItWorks: "Minimizes cognitive load without stripping power from advanced users.",
        url: "https://stripe.com",
      },
    ],
    tradeoffs: [
      "Offline baseline uses local heuristics; configure GEMINI_API_KEY for deep domain-specific tradeoffs and live sources.",
    ],
    antiPatterns: [
      "Stacking modals on top of modals or forcing tiny 60px scrollbars inside dialogs.",
      "Hiding error causes behind vague toast messages without a recovery action.",
    ],
    implementationChecklist: [
      "Keep primary actions visible above the fold at 1280×800 without page scrolling",
      "Provide immediate visual response (<100ms) on every interactive control",
      "Use inline Cancel / Confirm for destructive controls with stable layout width",
    ],
    accessibilityChecklist: [
      "Maintain full keyboard operability (Tab, Enter, Space, Escape) with visible focus rings",
      "Use semantic landmarks and polite aria-live announcements for asynchronous state changes",
    ],
    sources: [
      {
        title: "Nielsen Norman Group — 10 Usability Heuristics for User Interface Design",
        url: "https://www.nngroup.com/articles/ten-usability-heuristics/",
      },
    ],
    createdAt: nowIso,
  };
}
