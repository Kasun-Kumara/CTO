"use client";

import { useEffect, useMemo, useState } from "react";
import { SectionCard } from "./app-shell";

type DeployStatus = "Ready" | "Error" | "Building";
type DeployEnv = "Prod" | "Preview" | "Development";

type Deployment = {
  id: string;
  project: string;
  branch: string;
  commit: string;
  createdTime: string;
  status: DeployStatus;
  duration: string;
  environment: DeployEnv;
  url: string;
};

type LogEntry = {
  id: string;
  level: "info" | "warn" | "error";
  message: string;
  timestamp: string;
  source?: string;
};

type FailureAnalysis = {
  errorSummary: string;
  rootCauseExplanation: string;
  suggestedFix: string;
  confidenceScore: number;
};

type DeploymentsApiResponse = {
  ok: boolean;
  deployments: Array<{
    id: string;
    projectName: string;
    environment: "production" | "preview" | "development";
    status: "success" | "failed" | "building" | "queued";
    url?: string;
    durationMs?: number;
    createdAt: string;
    branch?: string;
    commit?: string;
  }>;
  error?: string;
};

type LogsApiResponse = {
  ok: boolean;
  deploymentId: string;
  logs: LogEntry[];
  error?: string;
};

const fallbackDeployments: Deployment[] = [
  {
    id: "dep_4ad2",
    project: "pulseboard-app",
    branch: "main",
    commit: "9f3a2be",
    createdTime: "2026-05-03T09:12:00.000Z",
    status: "Ready",
    duration: "1m 36s",
    environment: "Prod",
    url: "pulseboard-app.vercel.app"
  },
  {
    id: "dep_4ac1",
    project: "pulseboard-growth",
    branch: "feature/webinar-funnel",
    commit: "d13ce87",
    createdTime: "2026-05-03T09:00:00.000Z",
    status: "Error",
    duration: "58s",
    environment: "Preview",
    url: "pulseboard-growth-git-webinar-funnel.vercel.app"
  },
  {
    id: "dep_4ab7",
    project: "pulseboard-api",
    branch: "release/canary",
    commit: "a81de09",
    createdTime: "2026-05-03T08:47:00.000Z",
    status: "Building",
    duration: "2m 26s",
    environment: "Preview",
    url: "pulseboard-api-git-release-canary.vercel.app"
  },
  {
    id: "dep_4aa3",
    project: "pulseboard-app",
    branch: "main",
    commit: "8be2ce1",
    createdTime: "2026-05-03T08:02:00.000Z",
    status: "Ready",
    duration: "1m 55s",
    environment: "Prod",
    url: "pulseboard-app.vercel.app"
  }
];

const fallbackLogs: Record<string, LogEntry[]> = {
  dep_4ac1: [
    {
      id: "log_1",
      level: "error",
      message: "Error: Missing required environment variable STRIPE_WEBHOOK_SECRET",
      timestamp: "2026-05-03T09:00:21.000Z",
      source: "build"
    },
    {
      id: "log_2",
      level: "error",
      message: "at validateCheckoutConfig (/app/.next/server/chunks/billing-config.js:184:13)",
      timestamp: "2026-05-03T09:00:22.000Z",
      source: "build"
    },
    {
      id: "log_3",
      level: "error",
      message: "Build exited with code 1 while initializing checkout webhook handlers",
      timestamp: "2026-05-03T09:00:23.000Z",
      source: "runtime"
    }
  ]
};

const fallbackAnalysis: FailureAnalysis = {
  errorSummary: "Preview build failed during checkout configuration bootstrap.",
  rootCauseExplanation:
    "The preview deployment imported billing webhook logic that expects STRIPE_WEBHOOK_SECRET, but that environment variable is only configured in production. The build fails before the app can initialize checkout handlers.",
  suggestedFix:
    "Add STRIPE_WEBHOOK_SECRET to the preview environment, re-run config validation in CI, and isolate webhook bootstrapping so preview-only deploys do not fail on billing secrets.",
  confidenceScore: 94
};

const currentVsPrevious = [
  {
    metric: "TTFB",
    current: "241ms",
    previous: "198ms",
    delta: "+22%",
    trend: "worse"
  },
  {
    metric: "Checkout Start Rate",
    current: "58%",
    previous: "66%",
    delta: "-12%",
    trend: "worse"
  },
  {
    metric: "Error Rate",
    current: "0.42%",
    previous: "0.21%",
    delta: "+100%",
    trend: "worse"
  },
  {
    metric: "Build Time",
    current: "1m 36s",
    previous: "1m 55s",
    delta: "-11%",
    trend: "better"
  }
];

function statusTone(status: DeployStatus) {
  if (status === "Ready") {
    return "border-emerald-300/20 bg-emerald-300/10 text-emerald-200";
  }

  if (status === "Error") {
    return "border-rose-300/20 bg-rose-300/10 text-rose-200";
  }

  return "border-amber-300/20 bg-amber-300/10 text-amber-200";
}

function envTone(environment: DeployEnv) {
  if (environment === "Prod") {
    return "border-sky-300/20 bg-sky-300/10 text-sky-200";
  }

  if (environment === "Preview") {
    return "border-violet-300/20 bg-violet-300/10 text-violet-200";
  }

  return "border-white/10 bg-white/5 text-slate-300";
}

function formatDuration(durationMs?: number) {
  if (!durationMs || durationMs <= 0) {
    return "N/A";
  }

  const minutes = Math.floor(durationMs / 60000);
  const seconds = Math.round((durationMs % 60000) / 1000);

  if (!minutes) {
    return `${seconds}s`;
  }

  return `${minutes}m ${seconds}s`;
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

function mapDeploymentStatus(status: "success" | "failed" | "building" | "queued"): DeployStatus {
  if (status === "success") {
    return "Ready";
  }

  if (status === "failed") {
    return "Error";
  }

  return "Building";
}

function mapEnvironment(environment: "production" | "preview" | "development"): DeployEnv {
  if (environment === "production") {
    return "Prod";
  }

  if (environment === "preview") {
    return "Preview";
  }

  return "Development";
}

export function DeploymentsConsole() {
  const [deployments, setDeployments] = useState<Deployment[]>(fallbackDeployments);
  const [loadingDeployments, setLoadingDeployments] = useState(true);
  const [deploymentsError, setDeploymentsError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState(
    fallbackDeployments.find((deployment) => deployment.status === "Error")?.id ??
      fallbackDeployments[0].id
  );
  const [logsByDeployment, setLogsByDeployment] = useState<Record<string, LogEntry[]>>(fallbackLogs);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logsError, setLogsError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<FailureAnalysis | null>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState(
    "AI standby. Select a deployment and trigger remediation or explanation."
  );

  useEffect(() => {
    let mounted = true;

    const loadDeployments = async () => {
      setLoadingDeployments(true);
      setDeploymentsError(null);

      try {
        const response = await fetch("/api/vercel/deployments", {
          cache: "no-store"
        });
        const payload = (await response.json()) as DeploymentsApiResponse;

        if (!response.ok) {
          throw new Error(payload.error || "Failed to load deployments.");
        }

        const mappedDeployments = payload.deployments.map((deployment) => ({
          id: deployment.id,
          project: deployment.projectName,
          branch: deployment.branch || "main",
          commit: deployment.commit || "unknown",
          createdTime: deployment.createdAt,
          status: mapDeploymentStatus(deployment.status),
          duration: formatDuration(deployment.durationMs),
          environment: mapEnvironment(deployment.environment),
          url: deployment.url || `${deployment.projectName}.vercel.app`
        }));

        if (!mounted) {
          return;
        }

        setDeployments(mappedDeployments.length ? mappedDeployments : fallbackDeployments);
        const preferred =
          mappedDeployments.find((deployment) => deployment.status === "Error") ||
          mappedDeployments[0];

        if (preferred) {
          setSelectedId(preferred.id);
        }
      } catch (error) {
        if (!mounted) {
          return;
        }

        setDeployments(fallbackDeployments);
        setDeploymentsError(
          error instanceof Error
            ? `${error.message} Showing fallback deployment data.`
            : "Failed to load deployments. Showing fallback deployment data."
        );
      } finally {
        if (mounted) {
          setLoadingDeployments(false);
        }
      }
    };

    void loadDeployments();

    return () => {
      mounted = false;
    };
  }, []);

  const selectedDeployment =
    deployments.find((deployment) => deployment.id === selectedId) ?? deployments[0];

  useEffect(() => {
    let mounted = true;

    if (!selectedDeployment || selectedDeployment.status !== "Error") {
      setLogsError(null);
      setAnalysis(null);
      return;
    }

    if (logsByDeployment[selectedDeployment.id]) {
      return;
    }

    const loadLogs = async () => {
      setLogsLoading(true);
      setLogsError(null);

      try {
        const response = await fetch(
          `/api/vercel/logs?deploymentId=${encodeURIComponent(selectedDeployment.id)}`,
          {
            cache: "no-store"
          }
        );
        const payload = (await response.json()) as LogsApiResponse;

        if (!response.ok) {
          throw new Error(payload.error || "Failed to load deployment logs.");
        }

        if (!mounted) {
          return;
        }

        setLogsByDeployment((current) => ({
          ...current,
          [selectedDeployment.id]: payload.logs
        }));
      } catch (error) {
        if (!mounted) {
          return;
        }

        setLogsError(
          error instanceof Error
            ? `${error.message} Showing fallback logs when available.`
            : "Failed to load deployment logs."
        );
      } finally {
        if (mounted) {
          setLogsLoading(false);
        }
      }
    };

    void loadLogs();

    return () => {
      mounted = false;
    };
  }, [selectedDeployment, logsByDeployment]);

  const selectedLogs = selectedDeployment ? logsByDeployment[selectedDeployment.id] || [] : [];

  const summary = useMemo(() => {
    const failed = deployments.filter((deployment) => deployment.status === "Error").length;
    const building = deployments.filter((deployment) => deployment.status === "Building").length;

    return {
      total: deployments.length,
      failed,
      building
    };
  }, [deployments]);

  const runAction = async (mode: "fix" | "explain") => {
    if (!selectedDeployment) {
      return;
    }

    if (mode === "fix") {
      setActionMessage(
        selectedDeployment.status === "Error"
          ? `Fix with AI prepared a remediation plan for ${selectedDeployment.project}: inject missing environment configuration, validate startup boot paths, and re-run the failed build.`
          : `Fix with AI found no blocking failure on ${selectedDeployment.project}. It recommends monitoring rollout and validating post-deploy health checks.`
      );
      return;
    }

    if (selectedDeployment.status !== "Error") {
      setActionMessage(
        `Explain failure: ${selectedDeployment.project} is not in an error state. Current status is ${selectedDeployment.status}.`
      );
      return;
    }

    setAnalysisLoading(true);
    setAnalysisError(null);

    try {
      const response = await fetch("/api/vercel/analyze-failure", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          deployment: selectedDeployment,
          logs: selectedLogs
        })
      });

      const payload = (await response.json()) as FailureAnalysis & { error?: string };

      if (!response.ok) {
        throw new Error(payload.error || "Failed to analyze deployment failure.");
      }

      setAnalysis(payload);
      setActionMessage(
        `Explain failure completed for ${selectedDeployment.id}. AI generated a root-cause summary and remediation path.`
      );
    } catch (error) {
      setAnalysis(fallbackAnalysis);
      setAnalysisError(
        error instanceof Error
          ? `${error.message} Showing fallback AI analysis.`
          : "Failed to analyze deployment failure. Showing fallback AI analysis."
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
                Release Control Plane
              </p>
              <h3 className="mt-3 max-w-3xl text-3xl font-semibold leading-tight sm:text-4xl">
                Production-grade deployment visibility with AI-assisted debugging and release comparison.
              </h3>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300">
                Track every deploy from the Vercel MCP server, isolate failures quickly, and understand how the current release compares to the last known good version.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Deployments</p>
                <p className="mt-2 text-2xl font-semibold text-white">
                  {summary.total.toString().padStart(2, "0")}
                </p>
              </div>
              <div className="rounded-2xl border border-rose-300/15 bg-rose-300/10 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.2em] text-rose-200/70">Failed</p>
                <p className="mt-2 text-2xl font-semibold text-white">
                  {summary.failed.toString().padStart(2, "0")}
                </p>
              </div>
              <div className="rounded-2xl border border-amber-300/15 bg-amber-300/10 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.2em] text-amber-200/70">Building</p>
                <p className="mt-2 text-2xl font-semibold text-white">
                  {summary.building.toString().padStart(2, "0")}
                </p>
              </div>
            </div>
          </div>

          {deploymentsError ? (
            <div className="mt-5 rounded-2xl border border-amber-300/15 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">
              {deploymentsError}
            </div>
          ) : null}
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <SectionCard
          title="Deployment List"
          subtitle="Live Vercel deployment history across production and preview environments."
        >
          <div className="space-y-4">
            {loadingDeployments ? (
              <div className="rounded-[28px] border border-white/10 bg-black/20 p-5 text-sm text-slate-300">
                Fetching deployments from the Vercel MCP server...
              </div>
            ) : null}

            {deployments.map((deployment) => {
              const isSelected = deployment.id === selectedId;

              return (
                <button
                  key={deployment.id}
                  onClick={() => setSelectedId(deployment.id)}
                  className={`w-full rounded-[28px] border p-5 text-left transition ${
                    isSelected
                      ? "border-sky-300/30 bg-white/[0.08]"
                      : "border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] hover:bg-white/[0.05]"
                  }`}
                >
                  <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h4 className="text-lg font-semibold text-white">{deployment.project}</h4>
                        <span
                          className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.2em] ${statusTone(deployment.status)}`}
                        >
                          {deployment.status}
                        </span>
                        <span
                          className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.2em] ${envTone(deployment.environment)}`}
                        >
                          {deployment.environment}
                        </span>
                      </div>
                      <p className="mt-3 text-sm text-slate-400">
                        {deployment.branch} · {deployment.commit} · {formatTimestamp(deployment.createdTime)}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-slate-300">{deployment.url}</p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 xl:text-right">
                      <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                          Build Duration
                        </p>
                        <p className="mt-2 text-base font-semibold text-white">
                          {deployment.duration}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                          Deployment ID
                        </p>
                        <p className="mt-2 text-base font-semibold text-white">{deployment.id}</p>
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
            title="Selected Deployment"
            subtitle="Expanded diagnostics and AI guidance for the active release."
          >
            <div className="rounded-[28px] border border-white/10 bg-black/20 p-5">
              <div className="flex flex-wrap items-center gap-3">
                <h4 className="text-lg font-semibold text-white">{selectedDeployment.project}</h4>
                <span
                  className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.2em] ${statusTone(selectedDeployment.status)}`}
                >
                  {selectedDeployment.status}
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Deployment {selectedDeployment.id} for {selectedDeployment.environment} was created{" "}
                {formatTimestamp(selectedDeployment.createdTime)} and finished in {selectedDeployment.duration}. Commit{" "}
                {selectedDeployment.commit} shipped from branch {selectedDeployment.branch}.
              </p>
            </div>

            {selectedDeployment.status === "Error" ? (
              <>
                <div className="rounded-[28px] border border-rose-300/10 bg-rose-300/5 p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-rose-200/70">Error Logs</p>
                  {logsError ? (
                    <div className="mt-3 rounded-2xl border border-amber-300/15 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">
                      {logsError}
                    </div>
                  ) : null}
                  <div className="mt-3 space-y-2 font-mono text-xs leading-6 text-rose-100">
                    {logsLoading && selectedLogs.length === 0 ? (
                      <p>Fetching logs from Vercel MCP...</p>
                    ) : (
                      selectedLogs.map((line) => (
                        <p key={line.id}>
                          [{line.level.toUpperCase()}] {line.message}
                        </p>
                      ))
                    )}
                  </div>
                </div>

                {(analysis || analysisLoading) && (
                  <div className="rounded-[28px] border border-sky-300/10 bg-sky-300/5 p-5">
                    <p className="text-xs uppercase tracking-[0.2em] text-sky-100/70">
                      AI Failure Analysis
                    </p>
                    {analysisLoading ? (
                      <p className="mt-3 text-sm leading-6 text-slate-200">
                        AI is analyzing deployment logs and release context...
                      </p>
                    ) : analysis ? (
                      <div className="mt-3 space-y-4 text-sm leading-6 text-slate-200">
                        <div>
                          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                            Error Summary
                          </p>
                          <p className="mt-2">{analysis.errorSummary}</p>
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                            Root Cause Explanation
                          </p>
                          <p className="mt-2">{analysis.rootCauseExplanation}</p>
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                            Suggested Fix
                          </p>
                          <p className="mt-2">{analysis.suggestedFix}</p>
                        </div>
                        <div className="rounded-2xl border border-emerald-300/15 bg-emerald-300/10 px-4 py-3">
                          <p className="text-xs uppercase tracking-[0.2em] text-emerald-100/70">
                            Confidence Score
                          </p>
                          <p className="mt-2 text-lg font-semibold text-white">
                            {analysis.confidenceScore}%
                          </p>
                        </div>
                      </div>
                    ) : null}
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-[28px] border border-emerald-300/10 bg-emerald-300/5 p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-emerald-200/70">
                  Release Health
                </p>
                <p className="mt-3 text-sm leading-6 text-slate-200">
                  No blocking failure detected, but AI recommends watching checkout start rate, onboarding latency, and error rate for the first 30 minutes because campaign demand is stressing the current release.
                </p>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                onClick={() => void runAction("fix")}
                className="rounded-2xl bg-white px-4 py-3 text-sm font-medium text-slate-950 transition hover:scale-[1.01]"
              >
                Fix with AI
              </button>
              <button
                onClick={() => void runAction("explain")}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10"
              >
                Explain Failure
              </button>
            </div>

            {analysisError ? (
              <div className="rounded-2xl border border-amber-300/15 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">
                {analysisError}
              </div>
            ) : null}

            <div className="rounded-[28px] border border-white/10 bg-black/20 p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">AI Action Output</p>
              <p className="mt-3 text-sm leading-6 text-slate-200">{actionMessage}</p>
            </div>
          </SectionCard>
        </div>
      </section>

      <SectionCard
        title="Current vs Previous Deploy"
        subtitle="Release performance comparison between the current deployment and the previous baseline."
      >
        <div className="grid gap-4 xl:grid-cols-4">
          {currentVsPrevious.map((item) => (
            <div
              key={item.metric}
              className="rounded-[28px] border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-5"
            >
              <p className="text-sm text-slate-400">{item.metric}</p>
              <div className="mt-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Current</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{item.current}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Previous</p>
                  <p className="mt-2 text-lg font-semibold text-slate-300">{item.previous}</p>
                </div>
              </div>
              <div
                className={`mt-4 rounded-2xl border px-3 py-2 text-sm ${
                  item.trend === "better"
                    ? "border-emerald-300/20 bg-emerald-300/10 text-emerald-200"
                    : "border-rose-300/20 bg-rose-300/10 text-rose-200"
                }`}
              >
                {item.delta} vs previous deploy
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
