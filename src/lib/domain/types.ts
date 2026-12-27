import { z } from "zod";

export const uxMaturitySchema = z.enum(["emerging", "battle-tested", "evolving"]);
export type UxMaturity = z.infer<typeof uxMaturitySchema>;

export const uxCategorySchema = z.enum([
  "interaction",
  "navigation",
  "ai-native",
  "feedback",
  "layout",
  "forms",
  "accessibility",
  "onboarding",
  "data-density",
  "visual-craft",
]);
export type UxCategory = z.infer<typeof uxCategorySchema>;

export const evaluationStatusSchema = z.enum(["new", "evaluating", "adopt", "watch", "dismissed"]);
export type EvaluationStatus = z.infer<typeof evaluationStatusSchema>;

export const evidenceStrengthSchema = z.enum(["strong", "moderate", "early-signal"]);
export type EvidenceStrength = z.infer<typeof evidenceStrengthSchema>;

export const researchFocusSchema = z.enum(["emerging", "battle-tested", "both"]);
export type ResearchFocus = z.infer<typeof researchFocusSchema>;

export const appPlatformSchema = z.enum([
  "web-desktop",
  "web-responsive",
  "pwa",
  "mobile",
  "creative-tool",
  "ai-workspace",
]);
export type AppPlatform = z.infer<typeof appPlatformSchema>;

export const realWorldExampleSchema = z.object({
  product: z.string().min(1),
  howTheyUseIt: z.string().min(1),
  whyItWorks: z.string().min(1),
  url: z.string().optional(),
});
export type RealWorldExample = z.infer<typeof realWorldExampleSchema>;

export const sourceLinkSchema = z.object({
  title: z.string().min(1),
  url: z.string().min(1),
});
export type SourceLink = z.infer<typeof sourceLinkSchema>;

export const uxPatternSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(1),
  tagline: z.string().min(1),
  summary: z.string().min(1),
  category: uxCategorySchema,
  maturity: uxMaturitySchema,
  evidenceStrength: evidenceStrengthSchema,
  status: evaluationStatusSchema,
  whenToUse: z.array(z.string()),
  avoidWhen: z.array(z.string()),
  tradeoffs: z.array(z.string()),
  accessibilityNotes: z.array(z.string()),
  realWorldExamples: z.array(realWorldExampleSchema),
  implementationSteps: z.array(z.string()),
  sourceUrls: z.array(sourceLinkSchema),
  applicableAppIds: z.array(z.string()),
  sourceCycleId: z.string().optional(),
  sourceQaId: z.string().optional(),
  sandboxId: z.string().optional(),
  notes: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type UxPattern = z.infer<typeof uxPatternSchema>;

export const portfolioAppSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  tagline: z.string(),
  platform: appPlatformSchema,
  stack: z.string(),
  currentUxChallenges: z.array(z.string()),
  uxGoals: z.array(z.string()),
  accentHue: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type PortfolioApp = z.infer<typeof portfolioAppSchema>;

export const researchDirectionSchema = z.object({
  id: z.string(),
  angle: z.string(),
  rationale: z.string(),
  queries: z.array(z.string()),
});
export type ResearchDirection = z.infer<typeof researchDirectionSchema>;

export const researchSourceSchema = z.object({
  id: z.string(),
  title: z.string(),
  url: z.string(),
  domain: z.string(),
  snippet: z.string(),
  retrievedVia: z.enum(["gemini-grounding", "tavily", "curated-offline"]),
});
export type ResearchSource = z.infer<typeof researchSourceSchema>;

export const researchTraceStepSchema = z.object({
  stage: z.enum(["plan", "retrieve", "evaluate", "recommend"]),
  status: z.enum(["completed", "skipped", "failed"]),
  summary: z.string(),
  durationMs: z.number(),
  timestamp: z.string(),
});
export type ResearchTraceStep = z.infer<typeof researchTraceStepSchema>;

export const researchCycleSchema = z.object({
  id: z.string(),
  topic: z.string(),
  focus: researchFocusSchema,
  targetAppId: z.string().optional(),
  mode: z.enum(["live", "demo-offline"]),
  status: z.enum(["completed", "failed"]),
  modelUsed: z.string(),
  directions: z.array(researchDirectionSchema),
  sources: z.array(researchSourceSchema),
  trace: z.array(researchTraceStepSchema),
  discoveredPatternIds: z.array(z.string()),
  executiveSummary: z.string(),
  error: z.string().optional(),
  createdAt: z.string(),
  completedAt: z.string(),
});
export type ResearchCycle = z.infer<typeof researchCycleSchema>;

export const qaThreadSchema = z.object({
  id: z.string(),
  question: z.string(),
  targetAppId: z.string().optional(),
  mode: z.enum(["live", "demo-offline"]),
  modelUsed: z.string(),
  usedWebGrounding: z.boolean(),
  verdict: z.string(),
  recommendedPattern: z.string(),
  realWorldExamples: z.array(realWorldExampleSchema),
  tradeoffs: z.array(z.string()),
  antiPatterns: z.array(z.string()),
  implementationChecklist: z.array(z.string()),
  accessibilityChecklist: z.array(z.string()),
  sources: z.array(sourceLinkSchema),
  linkedPatternId: z.string().optional(),
  linkedSandboxId: z.string().optional(),
  createdAt: z.string(),
});
export type QaThread = z.infer<typeof qaThreadSchema>;

export const uxSandboxSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  subtitle: z.string(),
  principleSummary: z.string(),
  sourcePatternId: z.string().optional(),
  sourceQaId: z.string().optional(),
  targetAppId: z.string().optional(),
  mode: z.enum(["live-ai", "curated"]),
  html: z.string(),
  agentBrief: z.string(),
  checklist: z.array(z.string()),
  lastScaffoldedPath: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type UxSandbox = z.infer<typeof uxSandboxSchema>;

export const workspaceSettingsSchema = z.object({
  geminiModel: z.string().min(1),
  sandboxRootDir: z.string().min(1),
  defaultFocus: researchFocusSchema,
});
export type WorkspaceSettings = z.infer<typeof workspaceSettingsSchema>;

export const workspaceDataSchema = z.object({
  schemaVersion: z.literal(1),
  apps: z.array(portfolioAppSchema),
  patterns: z.array(uxPatternSchema),
  cycles: z.array(researchCycleSchema),
  qaThreads: z.array(qaThreadSchema),
  sandboxes: z.array(uxSandboxSchema),
  settings: workspaceSettingsSchema,
});
export type WorkspaceData = z.infer<typeof workspaceDataSchema>;

export interface ProviderStatus {
  geminiConfigured: boolean;
  geminiSource: "env" | "local" | "none";
  geminiModel: string;
  tavilyConfigured: boolean;
  tavilySource: "env" | "local" | "none";
  sandboxRootDir: string;
}

export const CATEGORY_LABELS: Record<UxCategory, string> = {
  interaction: "Interaction",
  navigation: "Navigation",
  "ai-native": "AI-Native UX",
  feedback: "Feedback & Undo",
  layout: "Layout & Density",
  forms: "Forms & Input",
  accessibility: "Accessibility",
  onboarding: "Onboarding",
  "data-density": "Data & Tables",
  "visual-craft": "Visual Craft",
};

export const MATURITY_LABELS: Record<UxMaturity, string> = {
  emerging: "Emerging",
  "battle-tested": "Battle-Tested",
  evolving: "Evolving",
};

export const STATUS_LABELS: Record<EvaluationStatus, string> = {
  new: "New",
  evaluating: "Evaluating",
  adopt: "Adopt",
  watch: "Watch",
  dismissed: "Dismissed",
};

export function slugify(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return cleaned || "ux-sandbox";
}
