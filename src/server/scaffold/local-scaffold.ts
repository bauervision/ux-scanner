import "server-only";

import fs from "node:fs";
import path from "node:path";
import { buildStarterProjectFiles } from "@/lib/domain/starter-project";
import { slugify, type UxSandbox } from "@/lib/domain/types";

export interface ScaffoldResult {
  projectDir: string;
  filesWritten: string[];
}

/**
 * Safely writes a runnable standalone Vite + React + TypeScript test project
 * to a subfolder inside the user's configured sandbox root directory.
 */
export function scaffoldSandboxProject(
  sandbox: UxSandbox,
  sandboxRootDir: string,
  customFolderName?: string,
): ScaffoldResult {
  const resolvedRoot = path.resolve(
    /* turbopackIgnore: true */ sandboxRootDir.trim() || "C:\\dev\\ux-sandboxes",
  );
  const repoRoot = path.resolve(/* turbopackIgnore: true */ process.cwd());

  // Prevent accidentally writing scaffolded test projects inside the UX Scanner repo itself.
  if (
    resolvedRoot.toLowerCase() === repoRoot.toLowerCase() ||
    resolvedRoot.toLowerCase().startsWith(`${repoRoot.toLowerCase()}${path.sep}`)
  ) {
    throw new Error(
      "Sandbox root directory must be outside the UX Scanner repository (e.g. C:\\dev\\ux-sandboxes).",
    );
  }

  const folderSlug = slugify(customFolderName || `ux-test-${sandbox.slug}`);
  const projectDir = path.resolve(resolvedRoot, folderSlug);

  if (!projectDir.toLowerCase().startsWith(`${resolvedRoot.toLowerCase()}${path.sep}`)) {
    throw new Error("Invalid project folder name.");
  }

  fs.mkdirSync(projectDir, { recursive: true });
  const files = buildStarterProjectFiles(sandbox);
  const filesWritten: string[] = [];

  for (const file of files) {
    const destPath = path.resolve(projectDir, file.relativePath);
    if (!destPath.toLowerCase().startsWith(`${projectDir.toLowerCase()}${path.sep}`)) {
      throw new Error(`Unsafe relative path in starter project: ${file.relativePath}`);
    }
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, file.content, "utf8");
    filesWritten.push(file.relativePath);
  }

  return { projectDir, filesWritten };
}
