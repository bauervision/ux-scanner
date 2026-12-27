import { NextResponse } from "next/server";
import { mutateWorkspace } from "@/server/store/db";

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const { workspace, result } = mutateWorkspace((draft) => {
    const before = draft.qaThreads.length;
    draft.qaThreads = draft.qaThreads.filter((q) => q.id !== id);
    return draft.qaThreads.length < before;
  });

  if (!result) {
    return NextResponse.json({ error: "Q&A thread not found." }, { status: 404 });
  }
  return NextResponse.json({ workspace });
}
