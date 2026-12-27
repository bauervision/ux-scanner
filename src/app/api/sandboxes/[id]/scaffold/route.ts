import { NextResponse } from "next/server";
import { z } from "zod";
import { getProviderStatus } from "@/server/config/providers";
import { scaffoldSandboxProject } from "@/server/scaffold/local-scaffold";
import { loadWorkspace, mutateWorkspace } from "@/server/store/db";

const scaffoldBodySchema = z.object({
  folderName: z.string().trim().max(64).optional(),
});

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const raw: unknown = await request.json().catch(() => ({}));
    const parsed = scaffoldBodySchema.safeParse(raw);
    const folderName = parsed.success ? parsed.data.folderName : undefined;

    const current = loadWorkspace();
    const sandbox = current.sandboxes.find((s) => s.id === id);
    if (!sandbox) {
      return NextResponse.json({ error: "Sandbox not found." }, { status: 404 });
    }

    const status = getProviderStatus(current.settings);
    const result = scaffoldSandboxProject(sandbox, status.sandboxRootDir, folderName);

    const { workspace } = mutateWorkspace((draft) => {
      const target = draft.sandboxes.find((s) => s.id === id);
      if (target) {
        target.lastScaffoldedPath = result.projectDir;
        target.updatedAt = new Date().toISOString();
      }
    });

    return NextResponse.json({
      projectDir: result.projectDir,
      filesWritten: result.filesWritten,
      workspace,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to scaffold local project.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
