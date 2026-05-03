"use client";

import { useEffect, useMemo, useState } from "react";
import { SectionCard } from "./app-shell";

type RepoOverview = {
  id: string;
  name: string;
  owner: string;
  branch: string;
  stars: number;
  openIssues: number;
  pullRequests: number;
  lastCommitAt: string;
  description: string;
  visibility: string;
  recentCommit: {
    title: string;
    timestamp: string;
  };
  issues: IssueItem[];
  pullRequestItems: PullRequestItem[];
};

type IssueItem = {
  id: string;
  number: number;
  title: string;
  state: "open" | "closed";
  author: string;
  labels: string[];
  createdAt: string;
  repository?: string;
};

type PullRequestItem = {
  id: string;
  number: number;
  title: string;
  state: "open" | "closed" | "merged";
  author: string;
  createdAt: string;
  repository?: string;
};

type OverviewResponse = {
  ok: boolean;
  repositories: RepoOverview[];
  issues: IssueItem[];
  pullRequests: PullRequestItem[];
  summary: {
    totalRepos: number;
    totalOpenIssues: number;
    totalOpenPullRequests: number;
  };
  error?: string;
};

type AnalysisResponse = {
  codeHealthSummary: string;
  technicalDebtWarnings: string[];
  suggestedImprovements: string[];
};

type SuggestedIssue = {
  title: string;
  priority: "High" | "Medium" | "Low";
  effort: string;
  risk: "High" | "Medium" | "Low";
};

const fallbackOverview: OverviewResponse = {
  ok: true,
  repositories: [
    {
      id: "repo_1",
      name: "pulseboard-app",
      owner: "pulseboard",
      branch: "main",
      stars: 184,
      openIssues: 9,
      pullRequests: 4,
      lastCommitAt: "3 min ago",
      description:
        "Main customer product for analytics, checkout, onboarding, and workspace collaboration.",
      visibility: "Private",
      recentCommit: {
        title: "fix(checkout): restore session handoff after pricing selection",
        timestamp: "3 min ago"
      },
      issues: [
        {
          id: "issue_482",
          number: 482,
          title: "Checkout bug causing 12% drop in conversions",
          state: "open",
          author: "Revenue Systems",
          labels: ["checkout", "revenue"],
          createdAt: "14 min ago"
        }
      ],
      pullRequestItems: [
        {
          id: "pr_918",
          number: 918,
          title: "Patch checkout regression in pricing experiment",
          state: "open",
          author: "ava-chen",
          createdAt: "21 min ago"
        }
      ]
    },
    {
      id: "repo_2",
      name: "pulseboard-api",
      owner: "pulseboard",
      branch: "release/canary",
      stars: 127,
      openIssues: 6,
      pullRequests: 3,
      lastCommitAt: "17 min ago",
      description:
        "API and event pipeline handling auth, billing webhooks, metrics ingestion, and retention-critical product flows.",
      visibility: "Private",
      recentCommit: {
        title: "perf(api): split onboarding reads from batch inference traffic",
        timestamp: "17 min ago"
      },
      issues: [
        {
          id: "issue_479",
          number: 479,
          title: "Slow API response affecting trial retention",
          state: "open",
          author: "Platform Reliability",
          labels: ["latency", "retention"],
          createdAt: "26 min ago"
        }
      ],
      pullRequestItems: [
        {
          id: "pr_914",
          number: 914,
          title: "Reduce onboarding API latency under campaign load",
          state: "open",
          author: "nora-li",
          createdAt: "34 min ago"
        }
      ]
    },
    {
      id: "repo_3",
      name: "pulseboard-growth",
      owner: "pulseboard",
      branch: "feature/webinar-funnel",
      stars: 93,
      openIssues: 3,
      pullRequests: 2,
      lastCommitAt: "41 min ago",
      description:
        "Acquisition landing pages, referral engine, webinar campaign surfaces, and lifecycle conversion experiments.",
      visibility: "Private",
      recentCommit: {
        title: "feat(growth): launch webinar CTA and referral follow-up sequence",
        timestamp: "41 min ago"
      },
      issues: [
        {
          id: "issue_471",
          number: 471,
          title: "Preview deploy missing billing secret",
          state: "open",
          author: "Growth UX",
          labels: ["preview", "env"],
          createdAt: "42 min ago"
        }
      ],
      pullRequestItems: [
        {
          id: "pr_907",
          number: 907,
          title: "Add alerting for failed billing webhook retries",
          state: "merged",
          author: "jay-kim",
          createdAt: "51 min ago"
        }
      ]
    }
  ],
  issues: [
    {
      id: "issue_482",
      number: 482,
      title: "Checkout bug causing 12% drop in conversions",
      state: "open",
      author: "Revenue Systems",
      labels: ["checkout", "revenue"],
      createdAt: "14 min ago",
      repository: "pulseboard-app"
    },
    {
      id: "issue_479",
      number: 479,
      title: "Slow API response affecting trial retention",
      state: "open",
      author: "Platform Reliability",
      labels: ["latency", "retention"],
      createdAt: "26 min ago",
      repository: "pulseboard-api"
    },
    {
      id: "issue_471",
      number: 471,
      title: "Preview deploy missing billing secret",
      state: "open",
      author: "Growth UX",
      labels: ["preview", "env"],
      createdAt: "42 min ago",
      repository: "pulseboard-growth"
    }
  ],
  pullRequests: [
    {
      id: "pr_918",
      number: 918,
      title: "Patch checkout regression in pricing experiment",
      state: "open",
      author: "ava-chen",
      createdAt: "21 min ago",
      repository: "pulseboard-app"
    },
    {
      id: "pr_914",
      number: 914,
      title: "Reduce onboarding API latency under campaign load",
      state: "open",
      author: "nora-li",
      createdAt: "34 min ago",
      repository: "pulseboard-api"
    },
    {
      id: "pr_907",
      number: 907,
      title: "Add alerting for failed billing webhook retries",
      state: "merged",
      author: "jay-kim",
      createdAt: "51 min ago",
      repository: "pulseboard-growth"
    }
  ],
  summary: {
    totalRepos: 3,
    totalOpenIssues: 3,
    totalOpenPullRequests: 3
  }
};

const aiSuggestedIssues: SuggestedIssue[] = [
  {
    title: "Refactor authentication module",
    priority: "High",
    effort: "4-6 days",
    risk: "Medium"
  },
  {
    title: "Fix memory leak in API route",
    priority: "High",
    effort: "1-2 days",
    risk: "High"
  },
  {
    title: "Reduce mobile onboarding payload size",
    priority: "Medium",
    effort: "2-3 days",
    risk: "Low"
  },
  {
    title: "Unify retry queue observability across services",
    priority: "Medium",
    effort: "3-5 days",
    risk: "Medium"
  }
];

function badgeTone(label: string) {
  if (label === "High" || label === "open") {
    return "border-rose-300/20 bg-rose-300/10 text-rose-200";
  }

  if (label === "Medium" || label === "merged") {
    return "border-amber-300/20 bg-amber-300/10 text-amber-200";
  }

  return "border-emerald-300/20 bg-emerald-300/10 text-emerald-200";
}

function riskTone(level: "High" | "Medium" | "Low") {
  if (level === "High") {
    return "border-rose-300/20 bg-rose-300/10 text-rose-200";
  }

  if (level === "Medium") {
    return "border-amber-300/20 bg-amber-300/10 text-amber-200";
  }

  return "border-emerald-300/20 bg-emerald-300/10 text-emerald-200";
}

function formatTimestamp(value: string) {
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) {
    return value;
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(parsed);
}

export function GitHubConsole() {
  const [overview, setOverview] = useState<OverviewResponse>(fallbackOverview);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [overviewError, setOverviewError] = useState<string | null>(null);
  const [selectedRepoId, setSelectedRepoId] = useState(fallbackOverview.repositories[0]?.id || "");
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadOverview = async () => {
      setLoadingOverview(true);
      setOverviewError(null);

      try {
        const response = await fetch("/api/github/overview", {
          cache: "no-store"
        });
        const payload = (await response.json()) as OverviewResponse;

        if (!response.ok) {
          throw new Error(payload.error || "Failed to load GitHub overview.");
        }

        if (!mounted) {
          return;
        }

        setOverview(payload);
        if (payload.repositories[0]) {
          setSelectedRepoId((current) =>
            current && payload.repositories.some((repo) => repo.id === current)
              ? current
              : payload.repositories[0].id
          );
        }
      } catch (error) {
        if (!mounted) {
          return;
        }

        setOverview(fallbackOverview);
        setOverviewError(
          error instanceof Error
            ? `${error.message} Showing fallback startup data.`
            : "Failed to load GitHub overview. Showing fallback startup data."
        );
      } finally {
        if (mounted) {
          setLoadingOverview(false);
        }
      }
    };

    void loadOverview();

    return () => {
      mounted = false;
    };
  }, []);

  const selectedRepo =
    overview.repositories.find((repo) => repo.id === selectedRepoId) || overview.repositories[0];

  const architectureSuggestions = useMemo(() => {
    if (!selectedRepo) {
      return [];
    }

    return [
      `Isolate ${selectedRepo.name} release-sensitive logic behind feature boundaries so checkout or auth experiments cannot spill across the stack.`,
      `Move the heaviest runtime paths in ${selectedRepo.name} behind clearer ownership and observability so regressions surface before deploy approval.`,
      `Use repo-level health gates that combine open issues, recent commits, and pull request risk before promoting changes into customer-facing environments.`
    ];
  }, [selectedRepo]);

  const technicalDebtAlerts = useMemo(() => {
    if (!selectedRepo) {
      return [];
    }

    return [
      `${selectedRepo.name} is carrying ${selectedRepo.openIssues} open issues, which is starting to dilute signal for the next critical fix.`,
      `Recent changes on ${selectedRepo.branch} suggest delivery pressure is high; pair faster review loops with clearer rollback paths.`,
      `Pull request volume for ${selectedRepo.name} is high enough that hidden coupling could slow the next production recovery if not simplified.`
    ];
  }, [selectedRepo]);

  const analyzeRepo = async () => {
    if (!selectedRepo || analysisLoading) {
      return;
    }

    setAnalysisLoading(true);
    setAnalysisError(null);

    try {
      const response = await fetch("/api/github/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          repository: selectedRepo
        })
      });

      const payload = (await response.json()) as AnalysisResponse & { error?: string };

      if (!response.ok) {
        throw new Error(payload.error || "Failed to analyze repository.");
      }

      setAnalysis(payload);
    } catch (error) {
      setAnalysisError(
        error instanceof Error ? error.message : "Failed to analyze repository."
      );
    } finally {
      setAnalysisLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <section className="glass relative overflow-hidden rounded-[28px] p-6">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-400/10 via-transparent to-violet-500/10" />
        <div className="relative">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
                Engineering Control Surface
              </p>
              <h3 className="mt-3 max-w-3xl text-3xl font-semibold leading-tight sm:text-4xl">
                Repository intelligence, delivery signals, and AI-guided engineering decisions in one place.
              </h3>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300">
                This view combines MCP-fetched repository activity, shipping risk, and technical strategy so the team can move like a high-leverage dev organization.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Repositories</p>
                <p className="mt-2 text-2xl font-semibold text-white">
                  {overview.summary.totalRepos.toString().padStart(2, "0")}
                </p>
              </div>
              <div className="rounded-2xl border border-amber-300/15 bg-amber-300/10 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.2em] text-amber-200/70">Open PRs</p>
                <p className="mt-2 text-2xl font-semibold text-white">
                  {overview.summary.totalOpenPullRequests.toString().padStart(2, "0")}
                </p>
              </div>
              <div className="rounded-2xl border border-rose-300/15 bg-rose-300/10 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.2em] text-rose-200/70">Open Issues</p>
                <p className="mt-2 text-2xl font-semibold text-white">
                  {overview.summary.totalOpenIssues.toString().padStart(2, "0")}
                </p>
              </div>
            </div>
          </div>

          {overviewError ? (
            <div className="mt-5 rounded-2xl border border-amber-300/15 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">
              {overviewError}
            </div>
          ) : null}
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <SectionCard
          title="Repository List"
          subtitle="MCP-connected repositories with live stars, commit recency, and issue pressure."
          action={
            <button
              onClick={() => void analyzeRepo()}
              disabled={!selectedRepo || analysisLoading}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {analysisLoading ? "Analyzing..." : "Analyze Repo"}
            </button>
          }
        >
          <div className="space-y-4">
            {loadingOverview ? (
              <div className="rounded-[28px] border border-white/10 bg-black/20 p-5 text-sm text-slate-300">
                Fetching repository overview from the MCP GitHub server...
              </div>
            ) : null}

            {overview.repositories.map((repo) => {
              const isSelected = repo.id === selectedRepo?.id;

              return (
                <button
                  key={repo.id}
                  type="button"
                  onClick={() => setSelectedRepoId(repo.id)}
                  className={`w-full rounded-[28px] border bg-gradient-to-b p-5 text-left transition ${
                    isSelected
                      ? "border-sky-300/30 from-sky-300/10 to-white/[0.02]"
                      : "border-white/10 from-white/[0.06] to-white/[0.02] hover:border-white/20"
                  }`}
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="max-w-2xl">
                      <div className="flex flex-wrap items-center gap-3">
                        <h4 className="text-lg font-semibold text-white">{repo.name}</h4>
                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-300">
                          {repo.visibility}
                        </span>
                        <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-amber-200">
                          {repo.stars} Stars
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-slate-300">{repo.description}</p>
                    </div>

                    <div className="grid gap-3 text-left sm:grid-cols-3 lg:text-right">
                      <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Branch</p>
                        <p className="mt-2 text-base font-semibold text-white">{repo.branch}</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Last Commit</p>
                        <p className="mt-2 text-base font-semibold text-white">
                          {formatTimestamp(repo.lastCommitAt)}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Open Issues</p>
                        <p className="mt-2 text-base font-semibold text-white">{repo.openIssues}</p>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </SectionCard>

        <div className="space-y-4">
          <SectionCard
            title="AI Code Review Summary"
            subtitle="Automated synthesis of the selected repository’s health."
          >
            <div className="rounded-[28px] border border-sky-300/10 bg-black/20 p-5">
              <p className="text-sm leading-7 text-slate-200">
                {analysis?.codeHealthSummary ||
                  (selectedRepo
                    ? `${selectedRepo.name} is carrying the highest signal around recent commits, issue pressure, and release coordination. Use AI analysis to generate a senior-level code health read.`
                    : "Select a repository to generate a code health summary.")}
              </p>
            </div>
          </SectionCard>

          <SectionCard
            title="Architecture Suggestions"
            subtitle="AI recommendations for improving system structure and engineering leverage."
          >
            <div className="space-y-3">
              {(analysis?.suggestedImprovements || architectureSuggestions).map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm leading-6 text-slate-300"
                >
                  {item}
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard
            title="Technical Debt Alerts"
            subtitle="AI-ranked code health concerns that can turn into delivery drag."
          >
            <div className="space-y-3">
              {(analysis?.technicalDebtWarnings || technicalDebtAlerts).map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-rose-300/10 bg-rose-300/5 px-4 py-3 text-sm leading-6 text-slate-300"
                >
                  {item}
                </div>
              ))}
            </div>

            {analysisError ? (
              <div className="mt-4 rounded-2xl border border-rose-300/15 bg-rose-300/10 px-4 py-3 text-sm text-rose-100">
                {analysisError}
              </div>
            ) : null}
          </SectionCard>
        </div>
      </section>

      <section className="grid gap-4 2xl:grid-cols-[1.05fr_0.95fr]">
        <SectionCard
          title="View Issues"
          subtitle="Issue panel aggregated from the MCP GitHub server."
        >
          <div className="space-y-4">
            {(selectedRepo?.issues || []).map((issue) => (
              <div
                key={issue.id}
                className="rounded-[28px] border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="text-base font-semibold text-white">
                    #{issue.number} {issue.title}
                  </h4>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.2em] ${badgeTone(issue.state)}`}
                  >
                    {issue.state}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-400">
                  {selectedRepo?.name} · {issue.author} · {formatTimestamp(issue.createdAt)}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {issue.labels.map((label) => (
                    <span
                      key={label}
                      className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.18em] text-slate-300"
                    >
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="View Pull Requests"
          subtitle="Review queue and recent pull request movement."
        >
          <div className="space-y-4">
            {(selectedRepo?.pullRequestItems || []).map((pullRequest) => (
              <div
                key={pullRequest.id}
                className="rounded-[28px] border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="text-base font-semibold text-white">
                    PR #{pullRequest.number} · {pullRequest.title}
                  </h4>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.2em] ${badgeTone(pullRequest.state)}`}
                  >
                    {pullRequest.state}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-400">
                  {selectedRepo?.name} · {pullRequest.author} · {formatTimestamp(pullRequest.createdAt)}
                </p>
              </div>
            ))}
          </div>
        </SectionCard>
      </section>

      <SectionCard
        title="AI Suggested Issues"
        subtitle="Proposed engineering work based on architecture patterns, code review signals, and delivery risk."
      >
        <div className="grid gap-4 xl:grid-cols-2">
          {aiSuggestedIssues.map((issue) => (
            <div
              key={issue.title}
              className="rounded-[28px] border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-5"
            >
              <h4 className="text-lg font-semibold text-white">{issue.title}</h4>
              <div className="mt-4 flex flex-wrap gap-3 text-sm">
                <span className={`rounded-full border px-3 py-1 ${riskTone(issue.priority)}`}>
                  Priority: {issue.priority}
                </span>
                <span className="rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-1 text-sky-200">
                  Effort: {issue.effort}
                </span>
                <span className={`rounded-full border px-3 py-1 ${riskTone(issue.risk)}`}>
                  Risk: {issue.risk}
                </span>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
