import "server-only";

import { GoogleGenAI } from "@google/genai";
import type { z } from "zod";
import type { SourceLink } from "@/lib/domain/types";

export interface GeminiCredentials {
  apiKey: string;
  model: string;
}

export interface GroundedResearchOutput {
  text: string;
  sources: SourceLink[];
}

export interface TavilyHit {
  title: string;
  url: string;
  content: string;
}

function stripMarkdownCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const match = /^```(?:json|html)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  return match ? match[1].trim() : trimmed;
}

function extractFirstJsonBlock(raw: string): string {
  const cleaned = stripMarkdownCodeFences(raw);
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return cleaned.slice(firstBrace, lastBrace + 1);
  }
  return cleaned;
}

export async function generateStructuredJson<T>(
  creds: GeminiCredentials,
  systemInstruction: string,
  userPrompt: string,
  schema: z.ZodType<T>,
  temperature = 0.25,
): Promise<T> {
  const ai = new GoogleGenAI({ apiKey: creds.apiKey });
  const response = await ai.models.generateContent({
    model: creds.model,
    contents: userPrompt,
    config: {
      systemInstruction,
      temperature,
      responseMimeType: "application/json",
    },
  });

  const text = response.text ?? "";
  if (!text.trim()) {
    throw new Error("Gemini returned an empty response.");
  }

  const parsed: unknown = JSON.parse(extractFirstJsonBlock(text));
  return schema.parse(parsed);
}

export async function runGroundedWebSearch(
  creds: GeminiCredentials,
  systemInstruction: string,
  userPrompt: string,
): Promise<GroundedResearchOutput> {
  const ai = new GoogleGenAI({ apiKey: creds.apiKey });
  const response = await ai.models.generateContent({
    model: creds.model,
    contents: userPrompt,
    config: {
      systemInstruction,
      temperature: 0.3,
      tools: [{ googleSearch: {} }],
    },
  });

  const text = response.text ?? "";
  const seen = new Set<string>();
  const sources: SourceLink[] = [];

  const candidates = response.candidates ?? [];
  for (const candidate of candidates) {
    const chunks = candidate.groundingMetadata?.groundingChunks ?? [];
    for (const chunk of chunks) {
      const uri = chunk.web?.uri?.trim();
      const title = chunk.web?.title?.trim() || uri || "Web Source";
      if (uri && /^https?:\/\//i.test(uri) && !seen.has(uri)) {
        seen.add(uri);
        sources.push({ title, url: uri });
      }
    }
  }

  return { text, sources };
}

export async function searchTavily(query: string, apiKey: string): Promise<TavilyHit[]> {
  const res = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: apiKey,
      query,
      search_depth: "basic",
      max_results: 4,
    }),
    signal: AbortSignal.timeout(15_000),
  });

  if (!res.ok) {
    return [];
  }

  const body = (await res.json()) as {
    results?: Array<{ title?: string; url?: string; content?: string }>;
  };

  return (body.results ?? [])
    .filter((r): r is { title: string; url: string; content: string } =>
      Boolean(r.url && /^https?:\/\//i.test(r.url)),
    )
    .map((r) => ({
      title: r.title?.trim() || r.url,
      url: r.url.trim(),
      content: (r.content ?? "").slice(0, 420),
    }));
}

export function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "web";
  }
}
