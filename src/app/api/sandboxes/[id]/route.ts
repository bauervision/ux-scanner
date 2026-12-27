import { NextResponse } from "next/server";
import { z } from "zod";
import { mutateWorkspace } from "@/server/store/db";

const patchSandboxSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  html: z.string().min(20).max(200_000).optional(),
  agentBrief: z.string().max(40_000).optional(),
});

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const raw: unknown = await request.json();
  const parsed = patchSandboxSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid sandbox update." },
      { status: 400 },
    );
  }

  const { workspace, result } = mutateWorkspace((draft) => {
    const target = draft.sandboxes.find((s) => s.id === id);
    if (!target) return null;
    if (parsed.data.title !== undefined) target.title = parsed.data.title;
    if (parsed.data.html !== undefined) target.html = parsed.data.html;
    if (parsed.data.agentBrief !== undefined) target.agentBrief = parsed.data.agentBrief;
    target.updatedAt = new Date().toISOString();
    return target;
  });

  if (!result) {
    return NextResponse.json({ error: "Sandbox not found." }, { status: 404 });
  }
  return NextResponse.json({ sandbox: result, workspace });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const { workspace, result } = mutateWorkspace((draft) => {
    const before = draft.sandboxes.length;
    draft.sandboxes = draft.sandboxes.filter((s) => s.id !== id);
    for (const p of draft.patterns) {
      if (p.sandboxId === id) p.sandboxId = undefined;
    }
    for (const q of draft.qaThreads) {
      if (q.linkedSandboxId === id) q.linkedSandboxId = undefined;
    }
    return draft.sandboxes.length < before;
  });

  if (!result) {
    return NextResponse.json({ error: "Sandbox not found." }, { status: 404 });
  }
  return NextResponse.json({ workspace });
}
