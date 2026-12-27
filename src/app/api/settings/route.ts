import { NextResponse } from "next/server";
import { z } from "zod";
import { normalizeGeminiModel } from "@/lib/domain/models";
import { researchFocusSchema } from "@/lib/domain/types";
import { getProviderStatus, saveLocalSecrets } from "@/server/config/providers";
import { mutateWorkspace } from "@/server/store/db";

const patchSettingsSchema = z.object({
  geminiModel: z.string().trim().min(2).max(80).optional(),
  sandboxRootDir: z.string().trim().min(2).max(260).optional(),
  defaultFocus: researchFocusSchema.optional(),
  geminiApiKey: z.string().nullable().optional(),
  tavilyApiKey: z.string().nullable().optional(),
});

export async function PATCH(request: Request) {
  const raw: unknown = await request.json();
  const parsed = patchSettingsSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid settings payload." },
      { status: 400 },
    );
  }

  if (parsed.data.geminiApiKey !== undefined || parsed.data.tavilyApiKey !== undefined) {
    saveLocalSecrets({
      geminiApiKey: parsed.data.geminiApiKey,
      tavilyApiKey: parsed.data.tavilyApiKey,
    });
  }

  const { workspace } = mutateWorkspace((draft) => {
    if (parsed.data.geminiModel !== undefined) {
      draft.settings.geminiModel = normalizeGeminiModel(parsed.data.geminiModel);
    }
    if (parsed.data.sandboxRootDir !== undefined) {
      draft.settings.sandboxRootDir = parsed.data.sandboxRootDir;
    }
    if (parsed.data.defaultFocus !== undefined) {
      draft.settings.defaultFocus = parsed.data.defaultFocus;
    }
  });

  const providerStatus = getProviderStatus(workspace.settings);
  return NextResponse.json({ workspace, providerStatus });
}
