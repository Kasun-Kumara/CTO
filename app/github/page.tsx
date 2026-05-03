import { GitHubConsole } from "@/components/github-console";
import { AppShell } from "@/components/app-shell";

export default function GitHubPage() {
  return (
    <AppShell
      eyebrow="Engineering Intelligence Layer"
      title="GitHub"
      searchPlaceholder="Search repos, commits, issues, pull requests"
    >
      <GitHubConsole />
    </AppShell>
  );
}
