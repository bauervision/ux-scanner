import { NextResponse } from "next/server";
import pkg from "../../../../package.json";
import { getProviderStatus } from "@/server/config/providers";
import { loadWorkspace } from "@/server/store/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const workspace = loadWorkspace();
  const providerStatus = getProviderStatus(workspace.settings);
  return NextResponse.json({
    version: pkg.version,
    workspace,
    providerStatus,
  });
}
