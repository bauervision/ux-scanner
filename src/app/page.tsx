import pkg from "../../package.json";
import { UxScannerShell } from "@/components/ux-scanner-shell";
import { getProviderStatus } from "@/server/config/providers";
import { loadWorkspace } from "@/server/store/db";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const workspace = loadWorkspace();
  const providerStatus = getProviderStatus(workspace.settings);

  return (
    <UxScannerShell
      version={pkg.version}
      initialWorkspace={workspace}
      initialProviderStatus={providerStatus}
    />
  );
}
