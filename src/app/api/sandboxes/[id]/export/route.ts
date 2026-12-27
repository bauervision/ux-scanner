import { NextResponse } from "next/server";
import { buildStarterProjectFiles } from "@/lib/domain/starter-project";
import { createZipBuffer } from "@/lib/domain/zip";
import { loadWorkspace } from "@/server/store/db";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const workspace = loadWorkspace();
  const sandbox = workspace.sandboxes.find((s) => s.id === id);
  if (!sandbox) {
    return NextResponse.json({ error: "Sandbox not found." }, { status: 404 });
  }

  const rootFolder = `ux-test-${sandbox.slug}`;
  const files = buildStarterProjectFiles(sandbox);
  const zipBytes = createZipBuffer(
    files.map((f) => ({
      path: `${rootFolder}/${f.relativePath}`,
      content: f.content,
    })),
  );

  return new NextResponse(Buffer.from(zipBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${rootFolder}.zip"`,
      "Cache-Control": "no-store",
    },
  });
}
