import { NextResponse } from "next/server";
import { z } from "zod";
import { generateInteractiveSandbox } from "@/server/ai/sandbox-engine";
import { loadWorkspace, mutateWorkspace } from "@/server/store/db";

const generateSandboxBodySchema = z.object({
  patternId: z.string().optional(),
  qaId: z.string().optional(),
  customPrompt: z.string().trim().max(800).optional(),
  targetAppId: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const raw: unknown = await request.json();
    const parsed = generateSandboxBodySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid sandbox request." },
        { status: 400 },
      );
    }

    if (!parsed.data.patternId && !parsed.data.qaId && !parsed.data.customPrompt) {
      return NextResponse.json(
        { error: "Provide a pattern, a Q&A thread, or a custom UX concept to spin up a sandbox." },
        { status: 400 },
      );
    }

    const current = loadWorkspace();
    const pattern = parsed.data.patternId
      ? current.patterns.find((p) => p.id === parsed.data.patternId)
      : undefined;
    const qaThread = parsed.data.qaId
      ? current.qaThreads.find((q) => q.id === parsed.data.qaId)
      : undefined;
    const targetApp = parsed.data.targetAppId
      ? current.apps.find((a) => a.id === parsed.data.targetAppId)
      : undefined;

    const sandbox = await generateInteractiveSandbox({
      pattern,
      qaThread,
      customPrompt: parsed.data.customPrompt,
      targetApp,
      geminiModel: current.settings.geminiModel,
    });

    const { workspace } = mutateWorkspace((draft) => {
      draft.sandboxes.unshift(sandbox);
      if (pattern) {
        const p = draft.patterns.find((item) => item.id === pattern.id);
        if (p) {
          p.sandboxId = sandbox.id;
          p.updatedAt = sandbox.createdAt;
        }
      }
      if (qaThread) {
        const q = draft.qaThreads.find((item) => item.id === qaThread.id);
        if (q) q.linkedSandboxId = sandbox.id;
      }
    });

    return NextResponse.json({ sandbox, workspace }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to generate UX sandbox.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
