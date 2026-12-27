import { NextResponse } from "next/server";
import { z } from "zod";
import { researchFocusSchema } from "@/lib/domain/types";
import { runUxResearchCycle } from "@/server/ai/research-engine";
import { loadWorkspace, mutateWorkspace } from "@/server/store/db";

const createCycleBodySchema = z.object({
  topic: z
    .string()
    .trim()
    .min(3, "Enter a UX topic or question to scan (at least 3 characters).")
    .max(260),
  focus: researchFocusSchema.default("both"),
  targetAppId: z.string().optional(),
  allowOfflineFallback: z.boolean().optional().default(true),
});

export async function POST(request: Request) {
  try {
    const raw: unknown = await request.json();
    const parsed = createCycleBodySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid research scan request." },
        { status: 400 },
      );
    }

    const current = loadWorkspace();
    const targetApp = parsed.data.targetAppId
      ? current.apps.find((a) => a.id === parsed.data.targetAppId)
      : undefined;

    const { cycle, newPatterns } = await runUxResearchCycle({
      topic: parsed.data.topic,
      focus: parsed.data.focus,
      targetApp,
      geminiModel: current.settings.geminiModel,
      allowOfflineFallback: parsed.data.allowOfflineFallback,
    });

    const { workspace } = mutateWorkspace((draft) => {
      draft.cycles.unshift(cycle);
      draft.patterns.unshift(...newPatterns);
    });

    return NextResponse.json({ cycle, newPatterns, workspace }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to run UX research cycle.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
