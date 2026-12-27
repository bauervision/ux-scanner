export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

export const GEMINI_MODEL_PRESETS = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-3.5-pro",
] as const;

const DEPRECATED_GEMINI_MODELS = new Set([
  "gemini-2.5-flash",
  "models/gemini-2.5-flash",
  "gemini-2.0-flash",
  "models/gemini-2.0-flash",
]);

export function normalizeGeminiModel(raw?: string | null): string {
  const trimmed = (raw ?? "").trim();
  const normalized = trimmed.replace(/^models\//i, "");
  if (!normalized || DEPRECATED_GEMINI_MODELS.has(normalized.toLowerCase())) {
    return DEFAULT_GEMINI_MODEL;
  }
  return normalized;
}
