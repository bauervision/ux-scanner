import "server-only";

import fs from "node:fs";
import path from "node:path";
import { normalizeGeminiModel } from "@/lib/domain/models";
import { createSeedWorkspace } from "@/lib/domain/seed";
import { workspaceDataSchema, type WorkspaceData } from "@/lib/domain/types";
import { getDataDir } from "@/server/config/providers";

function getWorkspaceFilePath(): string {
  return path.join(getDataDir(), "workspace.json");
}

function writeWorkspaceAtomic(data: WorkspaceData): void {
  const dir = getDataDir();
  fs.mkdirSync(dir, { recursive: true });
  const target = getWorkspaceFilePath();
  const tmp = `${target}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, target);
}

export function loadWorkspace(): WorkspaceData {
  const filePath = getWorkspaceFilePath();
  const defaultSandboxRoot = process.env.UX_SCANNER_SANDBOX_ROOT?.trim() || "C:\\dev\\ux-sandboxes";

  if (!fs.existsSync(filePath)) {
    const seeded = createSeedWorkspace(defaultSandboxRoot);
    writeWorkspaceAtomic(seeded);
    return seeded;
  }

  try {
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    const validated = workspaceDataSchema.safeParse(parsed);
    if (validated.success) {
      const normalizedModel = normalizeGeminiModel(validated.data.settings.geminiModel);
      if (normalizedModel !== validated.data.settings.geminiModel) {
        validated.data.settings.geminiModel = normalizedModel;
        writeWorkspaceAtomic(validated.data);
      }
      return validated.data;
    }
  } catch {
    // Fall back to fresh seed if local store is corrupted.
  }

  const seeded = createSeedWorkspace(defaultSandboxRoot);
  writeWorkspaceAtomic(seeded);
  return seeded;
}

export function saveWorkspace(data: WorkspaceData): WorkspaceData {
  const validated = workspaceDataSchema.parse(data);
  writeWorkspaceAtomic(validated);
  return validated;
}

export function mutateWorkspace<T>(updater: (draft: WorkspaceData) => T): {
  workspace: WorkspaceData;
  result: T;
} {
  const current = loadWorkspace();
  const cloned = structuredClone(current);
  const result = updater(cloned);
  const saved = saveWorkspace(cloned);
  return { workspace: saved, result };
}
