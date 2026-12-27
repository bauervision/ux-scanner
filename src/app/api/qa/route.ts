import { NextResponse } from "next/server";
import { z } from "zod";
import { askBattleHardenedUx } from "@/server/ai/qa-engine";
import { loadWorkspace, mutateWorkspace } from "@/server/store/db";

const askBodySchema = z.object({
  question: z
    .string()
    .trim()
    .min(5, "Ask a specific UX question (at least 5 characters).")
    .max(600),
  targetAppId: z.string().optional(),
  useWebGrounding: z.boolean().optional().default(true),
});

export async function POST(request: Request) {
  try {
    const raw: unknown = await request.json();
    const parsed = askBodySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid UX question." },
        { status: 400 },
      );
    }

    const current = loadWorkspace();
    const targetApp = parsed.data.targetAppId
      ? current.apps.find((a) => a.id === parsed.data.targetAppId)
      : undefined;

    const thread = await askBattleHardenedUx({
      question: parsed.data.question,
      targetApp,
      useWebGrounding: parsed.data.useWebGrounding,
      existingPatterns: current.patterns,
      geminiModel: current.settings.geminiModel,
    });

    const { workspace } = mutateWorkspace((draft) => {
      draft.qaThreads.unshift(thread);
    });

    return NextResponse.json({ thread, workspace }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to answer UX question.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
