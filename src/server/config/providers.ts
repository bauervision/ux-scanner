import "server-only";

import fs from "node:fs";
import path from "node:path";
import { normalizeGeminiModel } from "@/lib/domain/models";
import type { ProviderStatus } from "@/lib/domain/types";

interface LocalSecrets {
  geminiApiKey?: string;
  tavilyApiKey?: string;
}

export function getDataDir(): string {
  const override = process.env.UX_SCANNER_DATA_DIR?.trim();
  if (override) {
    return path.resolve(override);
  }
  return path.join(process.cwd(), ".ux-scanner-data");
}

function getSecretsFilePath(): string {
  return path.join(getDataDir(), "secrets.local.json");
}

function readLocalSecrets(): LocalSecrets {
  try {
    const filePath = getSecretsFilePath();
    if (!fs.existsSync(filePath)) return {};
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    const record = parsed as Record<string, unknown>;
    return {
      geminiApiKey:
        typeof record.geminiApiKey === "string" ? record.geminiApiKey.trim() : undefined,
      tavilyApiKey:
        typeof record.tavilyApiKey === "string" ? record.tavilyApiKey.trim() : undefined,
    };
  } catch {
    return {};
  }
}

export function saveLocalSecrets(update: {
  geminiApiKey?: string | null;
  tavilyApiKey?: string | null;
}): void {
  const dir = getDataDir();
  fs.mkdirSync(dir, { recursive: true });
  const current = readLocalSecrets();
  const next: LocalSecrets = { ...current };

  if (update.geminiApiKey === null) {
    delete next.geminiApiKey;
  } else if (typeof update.geminiApiKey === "string" && update.geminiApiKey.trim()) {
    next.geminiApiKey = update.geminiApiKey.trim();
  }

  if (update.tavilyApiKey === null) {
    delete next.tavilyApiKey;
  } else if (typeof update.tavilyApiKey === "string" && update.tavilyApiKey.trim()) {
    next.tavilyApiKey = update.tavilyApiKey.trim();
  }

  const target = getSecretsFilePath();
  const tmp = `${target}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(next, null, 2), "utf8");
  fs.renameSync(tmp, target);
}

export function resolveProviderCredentials(settingsModel?: string): {
  geminiApiKey?: string;
  geminiSource: "env" | "local" | "none";
  geminiModel: string;
  tavilyApiKey?: string;
  tavilySource: "env" | "local" | "none";
} {
  const local = readLocalSecrets();
  const envGemini = process.env.GEMINI_API_KEY?.trim();
  const envTavily = process.env.TAVILY_API_KEY?.trim();

  const geminiApiKey = envGemini || local.geminiApiKey || undefined;
  const geminiSource = envGemini ? "env" : local.geminiApiKey ? "local" : "none";

  const tavilyApiKey = envTavily || local.tavilyApiKey || undefined;
  const tavilySource = envTavily ? "env" : local.tavilyApiKey ? "local" : "none";

  const geminiModel = normalizeGeminiModel(
    settingsModel?.trim() || process.env.GEMINI_MODEL?.trim(),
  );

  return {
    geminiApiKey,
    geminiSource,
    geminiModel,
    tavilyApiKey,
    tavilySource,
  };
}

export function getProviderStatus(settings: {
  geminiModel: string;
  sandboxRootDir: string;
}): ProviderStatus {
  const creds = resolveProviderCredentials(settings.geminiModel);
  return {
    geminiConfigured: Boolean(creds.geminiApiKey),
    geminiSource: creds.geminiSource,
    geminiModel: creds.geminiModel,
    tavilyConfigured: Boolean(creds.tavilyApiKey),
    tavilySource: creds.tavilySource,
    sandboxRootDir:
      process.env.UX_SCANNER_SANDBOX_ROOT?.trim() ||
      settings.sandboxRootDir ||
      "C:\\dev\\ux-sandboxes",
  };
}
