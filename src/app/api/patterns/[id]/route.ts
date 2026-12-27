import { NextResponse } from "next/server";
import { z } from "zod";
import { evaluationStatusSchema } from "@/lib/domain/types";
import { mutateWorkspace } from "@/server/store/db";

const patchPatternSchema = z.object({
  status: evaluationStatusSchema.optional(),
  notes: z.string().max(4000).optional(),
  applicableAppIds: z.array(z.string()).optional(),
});

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const raw: unknown = await request.json();
  const parsed = patchPatternSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload." },
      { status: 400 },
    );
  }

  const { workspace, result } = mutateWorkspace((draft) => {
    const target = draft.patterns.find((p) => p.id === id);
    if (!target) return null;
    if (parsed.data.status !== undefined) target.status = parsed.data.status;
    if (parsed.data.notes !== undefined) target.notes = parsed.data.notes;
    if (parsed.data.applicableAppIds !== undefined) {
      target.applicableAppIds = parsed.data.applicableAppIds;
    }
    target.updatedAt = new Date().toISOString();
    return target;
  });

  if (!result) {
    return NextResponse.json({ error: "Pattern not found." }, { status: 404 });
  }
  return NextResponse.json({ pattern: result, workspace });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const { workspace, result } = mutateWorkspace((draft) => {
    const before = draft.patterns.length;
    draft.patterns = draft.patterns.filter((p) => p.id !== id);
    return draft.patterns.length < before;
  });

  if (!result) {
    return NextResponse.json({ error: "Pattern not found." }, { status: 404 });
  }
  return NextResponse.json({ workspace });
}
