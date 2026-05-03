import { DeploymentsConsole } from "@/components/deployments-console";
import { AppShell } from "@/components/app-shell";

export default function DeploymentsPage() {
  return (
    <AppShell
      eyebrow="Release Infrastructure Layer"
      title="Deployments"
      searchPlaceholder="Search deploys, environments, build failures"
    >
      <DeploymentsConsole />
    </AppShell>
  );
}
