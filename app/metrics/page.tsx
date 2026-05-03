import { AppShell } from "@/components/app-shell";
import { MetricsConsole } from "@/components/metrics-console";

export default function MetricsPage() {
  return (
    <AppShell
      eyebrow="Autonomous Metrics Layer"
      title="Metrics"
      searchPlaceholder="Search metrics, anomalies, AI insights"
    >
      <MetricsConsole />
    </AppShell>
  );
}
