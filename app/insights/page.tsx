import { AppShell } from "@/components/app-shell";
import { InsightsConsole } from "@/components/insights-console";

export default function InsightsPage() {
  return (
    <AppShell
      eyebrow="Autonomous Analytics Layer"
      title="Insights"
      searchPlaceholder="Search anomalies, signals, suggested fixes"
    >
      <InsightsConsole />
    </AppShell>
  );
}
