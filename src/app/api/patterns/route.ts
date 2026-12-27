import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  evaluationStatusSchema,
  slugify,
  uxCategorySchema,
  uxMaturitySchema,
  type UxPattern,
} from "@/lib/domain/types";
import { mutateWorkspace } from "@/server/store/db";

const createPatternSchema = z.object({
  title: z.string().trim().min(3).max(120),
  tagline: z.string().trim().min(5).max(240),
  summary: z.string().trim().min(10).max(2000),
  category: uxCategorySchema.default("interaction"),
  maturity: uxMaturitySchema.default("battle-tested"),
  status: evaluationStatusSchema.default("evaluating"),
  sourceQaId: z.string().optional(),
  applicableAppIds: z.array(z.string()).optional().default([]),
  whenToUse: z.array(z.string()).optional().default([]),
  avoidWhen: z.array(z.string()).optional().default([]),
  tradeoffs: z.array(z.string()).optional().default([]),
  accessibilityNotes: z.array(z.string()).optional().default([]),
  implementationSteps: z.array(z.string()).optional().default([]),
  realWorldExamples: z
    .array(
      z.object({
        product: z.string(),
        howTheyUseIt: z.string(),
        whyItWorks: z.string(),
        url: z.string().optional(),
      }),
    )
    .optional()
    .default([]),
  sourceUrls: z
    .array(z.object({ title: z.string(), url: z.string() }))
    .optional()
    .default([]),
});

export async function POST(request: Request) {
  try {
    const raw: unknown = await request.json();
    const parsed = createPatternSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid pattern payload." },
        { status: 400 },
      );
    }

    const now = new Date().toISOString();
    const pattern: UxPattern = {
      id: `pat_${crypto.randomUUID().slice(0, 8)}`,
      slug: slugify(parsed.data.title),
      title: parsed.data.title,
      tagline: parsed.data.tagline,
      summary: parsed.data.summary,
      category: parsed.data.category,
      maturity: parsed.data.maturity,
      evidenceStrength: "moderate",
      status: parsed.data.status,
      whenToUse: parsed.data.whenToUse,
      avoidWhen: parsed.data.avoidWhen,
      tradeoffs: parsed.data.tradeoffs,
      accessibilityNotes: parsed.data.accessibilityNotes,
      realWorldExamples: parsed.data.realWorldExamples,
      implementationSteps: parsed.data.implementationSteps,
      sourceUrls: parsed.data.sourceUrls,
      applicableAppIds: parsed.data.applicableAppIds,
      sourceQaId: parsed.data.sourceQaId,
      notes: "",
      createdAt: now,
      updatedAt: now,
    };

    const { workspace } = mutateWorkspace((draft) => {
      draft.patterns.unshift(pattern);
      if (parsed.data.sourceQaId) {
        const qa = draft.qaThreads.find((q) => q.id === parsed.data.sourceQaId);
        if (qa) qa.linkedPatternId = pattern.id;
      }
    });

    return NextResponse.json({ pattern, workspace }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save pattern.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
