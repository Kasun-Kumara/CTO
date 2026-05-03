import { AlertsConsole } from "@/components/alerts-console";
import { AppShell } from "@/components/app-shell";

export default function AlertsPage() {
  return (
    <AppShell
      eyebrow="Incident Response Layer"
      title="Alerts"
      searchPlaceholder="Search incidents, severities, AI actions"
    >
      <AlertsConsole />
    </AppShell>
  );
}
