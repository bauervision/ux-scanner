import { NextResponse } from "next/server";
import { z } from "zod";
import { appPlatformSchema } from "@/lib/domain/types";
import { mutateWorkspace } from "@/server/store/db";

const patchAppSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  tagline: z.string().trim().max(220).optional(),
  platform: appPlatformSchema.optional(),
  stack: z.string().trim().max(160).optional(),
  currentUxChallenges: z.array(z.string().trim().min(1)).optional(),
  uxGoals: z.array(z.string().trim().min(1)).optional(),
  accentHue: z.string().trim().optional(),
});

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const raw: unknown = await request.json();
  const parsed = patchAppSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid app update." },
      { status: 400 },
    );
  }

  const { workspace, result } = mutateWorkspace((draft) => {
    const target = draft.apps.find((a) => a.id === id);
    if (!target) return null;
    if (parsed.data.name !== undefined) target.name = parsed.data.name;
    if (parsed.data.tagline !== undefined) target.tagline = parsed.data.tagline;
    if (parsed.data.platform !== undefined) target.platform = parsed.data.platform;
    if (parsed.data.stack !== undefined) target.stack = parsed.data.stack;
    if (parsed.data.currentUxChallenges !== undefined) {
      target.currentUxChallenges = parsed.data.currentUxChallenges;
    }
    if (parsed.data.uxGoals !== undefined) target.uxGoals = parsed.data.uxGoals;
    if (parsed.data.accentHue !== undefined) target.accentHue = parsed.data.accentHue;
    target.updatedAt = new Date().toISOString();
    return target;
  });

  if (!result) {
    return NextResponse.json({ error: "App not found." }, { status: 404 });
  }
  return NextResponse.json({ app: result, workspace });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const { workspace, result } = mutateWorkspace((draft) => {
    const before = draft.apps.length;
    draft.apps = draft.apps.filter((a) => a.id !== id);
    for (const p of draft.patterns) {
      p.applicableAppIds = p.applicableAppIds.filter((appId) => appId !== id);
    }
    return draft.apps.length < before;
  });

  if (!result) {
    return NextResponse.json({ error: "App not found." }, { status: 404 });
  }
  return NextResponse.json({ workspace });
}
