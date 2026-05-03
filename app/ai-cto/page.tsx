import { AICtoConsole } from "@/components/ai-cto-console";
import { AppShell } from "@/components/app-shell";

export default function AICtoPage() {
  return (
    <AppShell
      eyebrow="Autonomous Decision Layer"
      title="AI CTO"
      searchPlaceholder="Search decisions, incidents, reasoning"
    >
      <AICtoConsole />
    </AppShell>
  );
}
