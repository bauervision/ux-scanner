import "server-only";

import crypto from "node:crypto";
import { z } from "zod";
import {
  evidenceStrengthSchema,
  realWorldExampleSchema,
  slugify,
  uxCategorySchema,
  uxMaturitySchema,
  type PortfolioApp,
  type ResearchCycle,
  type ResearchDirection,
  type ResearchFocus,
  type ResearchSource,
  type ResearchTraceStep,
  type UxPattern,
} from "@/lib/domain/types";
import { resolveProviderCredentials } from "@/server/config/providers";
import {
  extractDomain,
  generateStructuredJson,
  runGroundedWebSearch,
  searchTavily,
} from "@/server/ai/gemini";

const planSchema = z.object({
  directions: z
    .array(
      z.object({
        id: z.string(),
        angle: z.string(),
        rationale: z.string(),
        queries: z.array(z.string()).min(1).max(3),
      }),
    )
    .min(1)
    .max(4),
});

const synthesisSchema = z.object({
  executiveSummary: z.string(),
  patterns: z
    .array(
      z.object({
        title: z.string(),
        tagline: z.string(),
        summary: z.string(),
        category: uxCategorySchema,
        maturity: uxMaturitySchema,
        evidenceStrength: evidenceStrengthSchema,
        whenToUse: z.array(z.string()),
        avoidWhen: z.array(z.string()),
        tradeoffs: z.array(z.string()),
        accessibilityNotes: z.array(z.string()),
        realWorldExamples: z.array(realWorldExampleSchema).min(1),
        implementationSteps: z.array(z.string()),
        sourceUrls: z
          .array(z.object({ title: z.string(), url: z.string() }))
          .optional()
          .default([]),
      }),
    )
    .min(1)
    .max(4),
});

export interface RunScanInput {
  topic: string;
  focus: ResearchFocus;
  targetApp?: PortfolioApp;
  geminiModel?: string;
  allowOfflineFallback?: boolean;
}

export interface RunScanOutput {
  cycle: ResearchCycle;
  newPatterns: UxPattern[];
}

export async function runUxResearchCycle(input: RunScanInput): Promise<RunScanOutput> {
  const startedAt = new Date();
  const cycleId = `cyc_${crypto.randomUUID().slice(0, 8)}`;
  const creds = resolveProviderCredentials(input.geminiModel);

  if (!creds.geminiApiKey) {
    if (input.allowOfflineFallback === false) {
      throw new Error(
        "GEMINI_API_KEY is not configured. Add it in Settings or .env.local to run a live web-grounded UX scan.",
      );
    }
    return buildOfflineDemoCycle(cycleId, input, startedAt);
  }

  const trace: ResearchTraceStep[] = [];
  const geminiCreds = { apiKey: creds.geminiApiKey, model: creds.geminiModel };

  const appContext = input.targetApp
    ? `Target App Context:
- Name: ${input.targetApp.name}
- Tagline: ${input.targetApp.tagline}
- Platform: ${input.targetApp.platform} (${input.targetApp.stack})
- Current UX Challenges: ${input.targetApp.currentUxChallenges.join("; ") || "None listed"}
- UX Goals: ${input.targetApp.uxGoals.join("; ") || "None listed"}`
    : "Target App Context: General web & desktop product portfolio.";

  const focusGuidance =
    input.focus === "emerging"
      ? "Prioritize fresh, emerging 2025-2026 UX patterns, AI-native interaction breakthroughs, and modern design system evolutions."
      : input.focus === "battle-tested"
        ? "Prioritize proven, industry-tested UX principles backed by usability studies (NN/g, Baymard, Apple HIG, Material 3) and elite shipped products."
        : "Blend cutting-edge emerging UX innovations with proven, battle-tested real-world UX patterns.";

  // Stage 1: Plan
  const planStart = Date.now();
  const plan = await generateStructuredJson(
    geminiCreds,
    `You are a Principal UX Researcher planning a bounded web research scan. Return valid JSON matching:
{"directions":[{"id":"D1","angle":"...","rationale":"...","queries":["query 1","query 2"]}]}
Generate 3 sharp, non-overlapping UX research directions with concrete search queries targeting real-world products, usability studies, and design systems.`,
    `Research Topic: ${input.topic}
Focus: ${focusGuidance}
${appContext}`,
    planSchema,
    0.3,
  );
  const directions: ResearchDirection[] = plan.directions;
  trace.push({
    stage: "plan",
    status: "completed",
    summary: `Planned ${directions.length} UX research directions (${directions.reduce((n, d) => n + d.queries.length, 0)} queries).`,
    durationMs: Date.now() - planStart,
    timestamp: new Date().toISOString(),
  });

  // Stage 2: Retrieve (Gemini Google Search Grounding + optional Tavily)
  const retrieveStart = Date.now();
  const groundedPrompt = `Research the following UX topic thoroughly using Google Search. Cite real shipped products (e.g. Linear, Figma, Stripe, Vercel, Notion, Apple HIG, Material 3, Nielsen Norman Group, Baymard, Arc, Cursor, Raycast), concrete interaction mechanics, usability evidence, tradeoffs, and WCAG accessibility details.

Topic: ${input.topic}
Focus: ${focusGuidance}
${appContext}

Research Directions & Queries to investigate:
${directions.map((d) => `- ${d.id} (${d.angle}): ${d.queries.join(" | ")}`).join("\n")}

Summarize the strongest evidence-backed findings with explicit product names and source references.`;

  const grounded = await runGroundedWebSearch(
    geminiCreds,
    "You are an evidence-driven UX researcher. Use web search to find real UX case studies, design system guidelines, usability research, and concrete product examples. Never fabricate URLs.",
    groundedPrompt,
  );

  const sources: ResearchSource[] = [];
  const seenUrls = new Set<string>();

  for (const s of grounded.sources) {
    if (!seenUrls.has(s.url)) {
      seenUrls.add(s.url);
      sources.push({
        id: `S${sources.length + 1}`,
        title: s.title,
        url: s.url,
        domain: extractDomain(s.url),
        snippet: "Retrieved via Gemini Google Search grounding.",
        retrievedVia: "gemini-grounding",
      });
    }
  }

  let tavilyContext = "";
  if (creds.tavilyApiKey) {
    const topQueries = directions.slice(0, 2).map((d) => d.queries[0]);
    const tavilyBatches = await Promise.all(
      topQueries.map((q) => searchTavily(q, creds.tavilyApiKey!)),
    );
    const hits = tavilyBatches.flat();
    for (const hit of hits) {
      if (!seenUrls.has(hit.url)) {
        seenUrls.add(hit.url);
        sources.push({
          id: `S${sources.length + 1}`,
          title: hit.title,
          url: hit.url,
          domain: extractDomain(hit.url),
          snippet: hit.content,
          retrievedVia: "tavily",
        });
      }
    }
    if (hits.length > 0) {
      tavilyContext = `\n\nAdditional Tavily Web Excerpts:\n${hits
        .map((h) => `- ${h.title} (${h.url}): ${h.content}`)
        .join("\n")}`;
    }
  }

  trace.push({
    stage: "retrieve",
    status: "completed",
    summary: `Retrieved ${sources.length} grounded web sources${creds.tavilyApiKey ? " (Gemini Search + Tavily)" : " (Gemini Google Search)"}.`,
    durationMs: Date.now() - retrieveStart,
    timestamp: new Date().toISOString(),
  });

  // Stage 3 & 4: Evaluate & Recommend structured UX patterns
  const evalStart = Date.now();
  const synthesis = await generateStructuredJson(
    geminiCreds,
    `You are a Principal UX Architect distilling web research into actionable, battle-hardened UX patterns for a software builder.
Return ONLY valid JSON with this exact shape:
{
  "executiveSummary": "2-3 sentence synthesis of what matters most",
  "patterns": [
    {
      "title": "Concise pattern name",
      "tagline": "One-sentence crisp value statement",
      "summary": "2-3 sentences explaining the UX mechanism and why it beats conventional UI",
      "category": "interaction|navigation|ai-native|feedback|layout|forms|accessibility|onboarding|data-density|visual-craft",
      "maturity": "emerging|battle-tested|evolving",
      "evidenceStrength": "strong|moderate|early-signal",
      "whenToUse": ["..."],
      "avoidWhen": ["..."],
      "tradeoffs": ["..."],
      "accessibilityNotes": ["..."],
      "realWorldExamples": [{"product":"...","howTheyUseIt":"...","whyItWorks":"...","url":"optional real url"}],
      "implementationSteps": ["Concrete step 1", "Concrete step 2"],
      "sourceUrls": [{"title":"...","url":"..."}]
    }
  ]
}
Produce 3 distinct, concrete, high-craft UX patterns. Only cite URLs from the provided source list.`,
    `Topic: ${input.topic}
Focus: ${input.focus}
${appContext}

Grounded Research Findings:
${grounded.text}
${tavilyContext}

Verified Retrieved Sources:
${sources.map((s) => `- [${s.id}] ${s.title} (${s.url})`).join("\n") || "None"}`,
    synthesisSchema,
    0.25,
  );

  const nowIso = new Date().toISOString();
  const newPatterns: UxPattern[] = synthesis.patterns.map((p, index) => {
    const id = `pat_${crypto.randomUUID().slice(0, 8)}`;
    const validUrls = p.sourceUrls.filter((s) => /^https?:\/\//i.test(s.url));
    const fallbackSources =
      validUrls.length > 0
        ? validUrls
        : sources.slice(index, index + 2).map((s) => ({ title: s.title, url: s.url }));

    return {
      id,
      slug: slugify(p.title),
      title: p.title,
      tagline: p.tagline,
      summary: p.summary,
      category: p.category,
      maturity: p.maturity,
      evidenceStrength: p.evidenceStrength,
      status: "new",
      whenToUse: p.whenToUse,
      avoidWhen: p.avoidWhen,
      tradeoffs: p.tradeoffs,
      accessibilityNotes: p.accessibilityNotes,
      realWorldExamples: p.realWorldExamples,
      implementationSteps: p.implementationSteps,
      sourceUrls: fallbackSources,
      applicableAppIds: input.targetApp ? [input.targetApp.id] : [],
      sourceCycleId: cycleId,
      notes: "",
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  });

  trace.push({
    stage: "evaluate",
    status: "completed",
    summary: `Evaluated evidence strength, real-world examples, tradeoffs, and WCAG requirements across ${newPatterns.length} candidate UX patterns.`,
    durationMs: Date.now() - evalStart,
    timestamp: nowIso,
  });

  trace.push({
    stage: "recommend",
    status: "completed",
    summary: `Added ${newPatterns.length} structured UX patterns to the Pattern Library, ready for evaluation or instant Sandbox generation.`,
    durationMs: 12,
    timestamp: nowIso,
  });

  const cycle: ResearchCycle = {
    id: cycleId,
    topic: input.topic,
    focus: input.focus,
    targetAppId: input.targetApp?.id,
    mode: "live",
    status: "completed",
    modelUsed: creds.geminiModel,
    directions,
    sources,
    trace,
    discoveredPatternIds: newPatterns.map((p) => p.id),
    executiveSummary: synthesis.executiveSummary,
    createdAt: startedAt.toISOString(),
    completedAt: nowIso,
  };

  return { cycle, newPatterns };
}

function buildOfflineDemoCycle(
  cycleId: string,
  input: RunScanInput,
  startedAt: Date,
): RunScanOutput {
  const nowIso = new Date().toISOString();
  const patId = `pat_${crypto.randomUUID().slice(0, 8)}`;
  const cleanTopic = input.topic.trim();

  const pattern: UxPattern = {
    id: patId,
    slug: slugify(`${cleanTopic}-pattern`),
    title: `Contextual Micro-Guidance for ${cleanTopic.slice(0, 36)}`,
    tagline:
      "Replace heavy multi-step tours with just-in-time contextual hints anchored directly to active controls.",
    summary: `Offline demo discovery for "${cleanTopic}". Configure GEMINI_API_KEY in Settings or .env.local to run live Google Search-grounded UX research across current case studies, Apple HIG, Material 3, NN/g, and leading products.`,
    category: input.focus === "emerging" ? "ai-native" : "interaction",
    maturity: input.focus === "battle-tested" ? "battle-tested" : "emerging",
    evidenceStrength: "moderate",
    status: "new",
    whenToUse: [
      `When introducing workflows related to "${cleanTopic}" without breaking user flow`,
      "When dense controls need brief clarity right at the point of decision",
    ],
    avoidWhen: [
      "Do not stack multiple floating tooltips simultaneously or block primary interactive buttons",
    ],
    tradeoffs: [
      "Requires explicit state tracking so hints dismiss permanently once the user completes the action",
    ],
    accessibilityNotes: [
      "Connect contextual hints with aria-describedby rather than hover-only tooltips",
      "Ensure keyboard focus reveals and dismisses contextual help cleanly via Escape",
    ],
    realWorldExamples: [
      {
        product: "Figma",
        howTheyUseIt:
          "Inline contextual banners and lightweight canvas hints triggered only when a tool is selected.",
        whyItWorks:
          "Teaches capability at the exact moment of relevance instead of upfront modal walls.",
        url: "https://figma.com",
      },
      {
        product: "Notion",
        howTheyUseIt:
          "Subtle placeholder prompts ('Type / for commands') right inside the editing surface.",
        whyItWorks: "Zero visual clutter while teaching power-user syntax effortlessly.",
        url: "https://notion.so",
      },
    ],
    implementationSteps: [
      "Identify the highest-friction decision point in the target workflow",
      "Replace blocking modal onboarding with an inline contextual cue that auto-retires after first use",
      "Test in Sandbox Lab comparing blocking modal tour vs. contextual inline hint",
    ],
    sourceUrls: [
      {
        title: "Nielsen Norman Group — Contextual Help & Onboarding",
        url: "https://www.nngroup.com/articles/onboarding-tutorials/",
      },
    ],
    applicableAppIds: input.targetApp ? [input.targetApp.id] : [],
    sourceCycleId: cycleId,
    notes:
      "Generated in offline demo mode — configure GEMINI_API_KEY for live web-grounded research.",
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const cycle: ResearchCycle = {
    id: cycleId,
    topic: cleanTopic,
    focus: input.focus,
    targetAppId: input.targetApp?.id,
    mode: "demo-offline",
    status: "completed",
    modelUsed: "Offline Demo Mode (No API Key)",
    directions: [
      {
        id: "D1",
        angle: `Core UX heuristics & real-world patterns for ${cleanTopic}`,
        rationale:
          "Offline demo direction — add GEMINI_API_KEY in Settings for live web grounding.",
        queries: [`${cleanTopic} UX best practices real world examples`],
      },
    ],
    sources: [
      {
        id: "S1",
        title: "Nielsen Norman Group — Onboarding & Contextual Help",
        url: "https://www.nngroup.com/articles/onboarding-tutorials/",
        domain: "nngroup.com",
        snippet: "Contextual, action-triggered guidance outperforms upfront modal walkthroughs.",
        retrievedVia: "curated-offline",
      },
    ],
    trace: [
      {
        stage: "plan",
        status: "completed",
        summary:
          "Planned 1 offline demo direction (add GEMINI_API_KEY in Settings to unlock live multi-direction web scans).",
        durationMs: 25,
        timestamp: nowIso,
      },
      {
        stage: "retrieve",
        status: "skipped",
        summary: "Live web search skipped because GEMINI_API_KEY is not configured yet.",
        durationMs: 5,
        timestamp: nowIso,
      },
      {
        stage: "evaluate",
        status: "completed",
        summary: "Synthesized 1 structured demo UX pattern with real-world references.",
        durationMs: 20,
        timestamp: nowIso,
      },
      {
        stage: "recommend",
        status: "completed",
        summary:
          "Saved demo pattern to the library. You can immediately spin up a live Sandbox for it.",
        durationMs: 5,
        timestamp: nowIso,
      },
    ],
    discoveredPatternIds: [patId],
    executiveSummary: `Completed an offline demo scan for "${cleanTopic}". Add your GEMINI_API_KEY in Settings (or .env.local) to unlock live Google Search-grounded UX research.`,
    createdAt: startedAt.toISOString(),
    completedAt: nowIso,
  };

  return { cycle, newPatterns: [pattern] };
}
