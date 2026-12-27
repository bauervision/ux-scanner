import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { appPlatformSchema, type PortfolioApp } from "@/lib/domain/types";
import { mutateWorkspace } from "@/server/store/db";

const createAppSchema = z.object({
  name: z.string().trim().min(2, "App name must be at least 2 characters.").max(80),
  tagline: z.string().trim().max(220).default(""),
  platform: appPlatformSchema.default("web-desktop"),
  stack: z.string().trim().max(160).default(""),
  currentUxChallenges: z.array(z.string().trim().min(1)).optional().default([]),
  uxGoals: z.array(z.string().trim().min(1)).optional().default([]),
  accentHue: z.string().trim().default("#34d399"),
});

export async function POST(request: Request) {
  const raw: unknown = await request.json();
  const parsed = createAppSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid app payload." },
      { status: 400 },
    );
  }

  const now = new Date().toISOString();
  const app: PortfolioApp = {
    id: `app_${crypto.randomUUID().slice(0, 8)}`,
    name: parsed.data.name,
    tagline: parsed.data.tagline,
    platform: parsed.data.platform,
    stack: parsed.data.stack,
    currentUxChallenges: parsed.data.currentUxChallenges,
    uxGoals: parsed.data.uxGoals,
    accentHue: parsed.data.accentHue,
    createdAt: now,
    updatedAt: now,
  };

  const { workspace } = mutateWorkspace((draft) => {
    draft.apps.unshift(app);
  });

  return NextResponse.json({ app, workspace }, { status: 201 });
}
