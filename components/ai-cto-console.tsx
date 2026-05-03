"use client";

import { DefaultChatTransport, type UIMessage } from "ai";
import { useChat } from "@ai-sdk/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CtoStructuredAnalysis } from "@/lib/ai-cto-context";
import { SectionCard } from "./app-shell";
import { useAutonomousMode, type Decision } from "./autonomous-mode-provider";

const suggestions = [
  "What should I improve?",
  "Why did revenue drop?",
  "What should we build next?"
];

const starterDecisions: Decision[] = [
  {
    id: "starter-1",
    title: "Roll back the checkout experiment",
    explanation:
      "Conversion is dropping faster than traffic is growing, which means the monetization path needs immediate stabilization before more acquisition spend compounds the leak.",
    priority: "High",
    action: "Pause the pricing experiment, verify checkout start rate, and re-measure conversion by release cohort."
  },
  {
    id: "starter-2",
    title: "Protect onboarding from API contention",
    explanation:
      "New users are arriving in larger numbers, but slower response times are delaying first value and increasing early retention risk.",
    priority: "High",
    action: "Isolate onboarding reads from batch workloads and monitor first-project completion latency."
  }
];

export function AICtoConsole() {
  const [input, setInput] = useState("");
  const [decisions, setDecisions] = useState<Decision[]>(starterDecisions);
  const [analysis, setAnalysis] = useState<CtoStructuredAnalysis | null>(null);
  const [decisionLoading, setDecisionLoading] = useState(false);
  const [decisionError, setDecisionError] = useState<string | null>(null);
  const [runningAction, setRunningAction] = useState<string | null>(null);
  const [actionLog, setActionLog] = useState<string>("No command executed yet.");
  const [decisionFeedback, setDecisionFeedback] = useState<Record<string, string>>({});
  const actionTimeouts = useRef<number[]>([]);
  const {
    enabled,
    setEnabled,
    autonomousDecisions,
    autonomousInsights,
    lastUpdatedLabel
  } = useAutonomousMode();

  const mergedDecisions = useMemo(
    () => [...autonomousDecisions, ...decisions].slice(0, 6),
    [autonomousDecisions, decisions]
  );

  const { messages, sendMessage, status, error } = useChat<UIMessage>({
    transport: new DefaultChatTransport({
      api: "/api/ai-cto/chat"
    }),
    messages: [
      {
        id: "welcome",
        role: "assistant",
        parts: [
          {
            type: "text",
            text: "AI CTO online. I’m tracking Pulseboard’s traffic surge, checkout regression, API latency, and release health. Ask me where to focus next."
          }
        ]
      }
    ]
  });

  useEffect(() => {
    return () => {
      actionTimeouts.current.forEach((timeout) => window.clearTimeout(timeout));
    };
  }, []);

  const fetchDecisions = async (question: string) => {
    setDecisionLoading(true);
    setDecisionError(null);

    try {
      const response = await fetch("/api/ai-cto/decisions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ question })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Failed to load decisions.");
      }

      setDecisions(
        payload.decisions.map((decision: Omit<Decision, "id">, index: number) => ({
          ...decision,
          id: `${decision.title}-${index}`
        }))
      );
    } catch (fetchError) {
      setDecisionError(
        fetchError instanceof Error ? fetchError.message : "Failed to load decisions."
      );
    } finally {
      setDecisionLoading(false);
    }
  };

  const fetchAnalysis = async (question: string) => {
    const response = await fetch("/api/ai-cto/analysis", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ question })
    });

    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.error || "Failed to generate analysis.");
    }

    setAnalysis({
      problem: payload.problem,
      rootCause: payload.rootCause,
      suggestedAction: payload.suggestedAction,
      priorityLevel: payload.priorityLevel
    });
  };

  const runPrompt = async (prompt: string) => {
    const trimmed = prompt.trim();

    if (!trimmed || status === "streaming" || status === "submitted") {
      return;
    }

    setInput("");
    try {
      await Promise.all([
        sendMessage({
          text: trimmed
        }),
        fetchDecisions(trimmed),
        fetchAnalysis(trimmed)
      ]);
    } catch (runError) {
      setDecisionError(
        runError instanceof Error ? runError.message : "Failed to update AI CTO analysis."
      );
    }
  };

  const simulateAction = (action: string) => {
    if (runningAction) {
      return;
    }

    setRunningAction(action);
    setActionLog(`${action} queued. Initializing mission workflow...`);

    const steps = [
      `${action} queued. Initializing mission workflow...`,
      `${action} in progress. Pulling current system context and relevant signals...`,
      `${action} completed. Mission control reports a successful simulated execution.`
    ];

    steps.forEach((step, index) => {
      const timeout = window.setTimeout(() => {
        setActionLog(step);

        if (index === steps.length - 1) {
          setRunningAction(null);
        }
      }, index * 900);

      actionTimeouts.current.push(timeout);
    });
  };

  const executeDecision = async (decision: Decision) => {
    if (!decision.execution || runningAction) {
      return;
    }

    setRunningAction(decision.id);
    setDecisionFeedback((current) => ({
      ...current,
      [decision.id]: `${decision.execution?.kind} queued...`
    }));

    try {
      if (decision.execution.kind === "github-issue") {
        const response = await fetch("/api/github/create-issue", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            owner: decision.execution.payload?.owner,
            repo: decision.execution.payload?.repo,
            title: decision.title,
            body: `${decision.explanation}\n\nSuggested action:\n${decision.action}`
          })
        });
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error || "Failed to create GitHub issue.");
        }

        setDecisionFeedback((current) => ({
          ...current,
          [decision.id]: `GitHub issue created: ${payload.issue.title}${payload.issue.number ? ` (#${payload.issue.number})` : ""}`
        }));
        setActionLog(`GitHub issue created successfully for decision "${decision.title}".`);
      } else if (decision.execution.kind === "vercel-redeploy") {
        const response = await fetch("/api/vercel/redeploy", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            deploymentId: decision.execution.payload?.deploymentId,
            projectName: decision.execution.payload?.projectName
          })
        });
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error || "Failed to redeploy project.");
        }

        setDecisionFeedback((current) => ({
          ...current,
          [decision.id]: `Redeploy triggered: ${payload.deployment.id} is now ${payload.deployment.status}.`
        }));
        setActionLog(`Redeploy triggered for ${payload.deployment.projectName || "selected project"}.`);
      } else {
        await new Promise((resolve) => window.setTimeout(resolve, 700));
        setDecisionFeedback((current) => ({
          ...current,
          [decision.id]: "Alert sent to incident command (mock)."
        }));
        setActionLog(`Mock alert sent for decision "${decision.title}".`);
      }
    } catch (executionError) {
      setDecisionFeedback((current) => ({
        ...current,
        [decision.id]:
          executionError instanceof Error
            ? executionError.message
            : "Failed to execute decision."
      }));
    } finally {
      setRunningAction(null);
    }
  };

  return (
    <div className="grid gap-4 2xl:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-4">
        <section className="glass relative overflow-hidden rounded-[28px] p-6">
          <div className="absolute inset-0 bg-gradient-to-br from-sky-400/10 via-transparent to-violet-500/10" />
          {enabled ? <div className="absolute inset-0 auto-scan opacity-80" /> : null}
          <div className="relative">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
                  Mission Control
                </p>
                <h3 className="mt-3 max-w-3xl text-3xl font-semibold leading-tight sm:text-4xl">
                  Senior-level operating guidance for product velocity, revenue quality, and system resilience.
                </h3>
              </div>
              <div className="flex flex-col gap-3">
                <label className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
                      Autonomous Mode
                    </p>
                    <p className="mt-1 text-sm text-slate-200">
                      Let the AI CTO generate new insights, decisions, alerts, and live updates.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => setEnabled(!enabled)}
                    className={`relative h-8 w-16 rounded-full border transition ${
                      enabled
                        ? "border-emerald-300/30 bg-emerald-300/20"
                        : "border-white/10 bg-white/5"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow-lg transition ${
                        enabled ? "left-9" : "left-1"
                      }`}
                    />
                  </button>
                </label>

                <div
                  className={`rounded-2xl border px-4 py-3 text-sm ${
                    enabled
                      ? "border-emerald-300/20 bg-emerald-300/10 text-emerald-100 live-pulse"
                      : "border-sky-300/20 bg-sky-300/10 text-sky-100"
                  }`}
                >
                  {enabled
                    ? "AI CTO is actively managing your startup"
                    : "Live AI streaming enabled. Decisions generated from current startup context."}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => void runPrompt(suggestion)}
                  className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10"
                >
                  {suggestion}
                </button>
              ))}
            </div>

            {enabled && autonomousInsights.length > 0 ? (
              <div className="mt-6 grid gap-3 lg:grid-cols-2">
                {autonomousInsights.map((insight) => (
                  <div
                    key={insight.id}
                    className="rounded-[24px] border border-emerald-300/15 bg-emerald-300/[0.06] p-4 auto-scan"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-white">{insight.title}</p>
                      <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-emerald-100">
                        {insight.impact}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-300">{insight.description}</p>
                    <p className="mt-3 text-xs uppercase tracking-[0.2em] text-slate-500">
                      Suggested fix
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-200">{insight.suggestedFix}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        <SectionCard
          title="AI CTO Chat"
          subtitle="Streaming executive responses grounded in live Vercel and GitHub MCP context."
          action={
            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-emerald-200">
              {status === "streaming" || status === "submitted"
                ? "Streaming"
                : enabled
                  ? lastUpdatedLabel
                  : "Ready"}
            </span>
          }
        >
          <div className="rounded-[28px] border border-white/10 bg-black/20 p-4">
            <div className="max-h-[420px] space-y-4 overflow-y-auto pr-1">
              {messages.map((message) => {
                const text = message.parts
                  ?.filter((part) => part.type === "text")
                  .map((part) => part.text)
                  .join("") || "";

                return (
                  <div
                    key={message.id}
                    className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm leading-6 shadow-soft ${
                        message.role === "user"
                          ? "bg-white text-slate-950"
                          : "border border-sky-300/10 bg-slate-950/80 text-slate-100"
                      }`}
                    >
                      {text || (
                        <span className="inline-flex gap-1">
                          <span className="h-2 w-2 animate-pulse rounded-full bg-sky-300" />
                          <span className="h-2 w-2 animate-pulse rounded-full bg-sky-300 [animation-delay:120ms]" />
                          <span className="h-2 w-2 animate-pulse rounded-full bg-sky-300 [animation-delay:240ms]" />
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {(error || decisionError) && (
              <div className="mt-4 rounded-2xl border border-rose-300/15 bg-rose-300/10 px-4 py-3 text-sm text-rose-100">
                {error?.message || decisionError}
              </div>
            )}

            <div className="mt-5 flex flex-col gap-3 lg:flex-row">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    void runPrompt(input);
                  }
                }}
                placeholder="Ask the AI CTO what to improve, why revenue dropped, or what to build next..."
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-sky-300/40"
              />
              <button
                onClick={() => void runPrompt(input)}
                className="rounded-2xl bg-white px-5 py-3 text-sm font-medium text-slate-950 transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
                disabled={status === "streaming" || status === "submitted"}
              >
                Send
              </button>
            </div>
          </div>
        </SectionCard>
      </div>

      <div className="space-y-4">
        <SectionCard
          title="CTO Analysis"
          subtitle="Structured diagnosis generated from the latest deployments and GitHub activity."
          action={
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-300">
              {decisionLoading ? "Analyzing" : "Structured"}
            </span>
          }
        >
          {analysis ? (
            <div className="space-y-4">
              <div className="rounded-[28px] border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Problem</p>
                <p className="mt-3 text-sm leading-6 text-slate-200">{analysis.problem}</p>
              </div>
              <div className="rounded-[28px] border border-rose-300/10 bg-rose-300/5 p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-rose-200/70">Root Cause</p>
                <p className="mt-3 text-sm leading-6 text-slate-200">{analysis.rootCause}</p>
              </div>
              <div className="rounded-[28px] border border-sky-300/10 bg-sky-300/5 p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-sky-100/70">
                  Suggested Action
                </p>
                <p className="mt-3 text-sm leading-6 text-slate-200">
                  {analysis.suggestedAction}
                </p>
              </div>
              <div className="rounded-2xl border border-amber-300/15 bg-amber-300/10 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.2em] text-amber-100/70">
                  Priority Level
                </p>
                <p className="mt-2 text-lg font-semibold text-white">
                  {analysis.priorityLevel}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-[28px] border border-white/10 bg-black/20 p-5 text-sm leading-6 text-slate-300">
              Ask a question like “Why did my app break?” and the AI CTO will analyze the latest deployments and GitHub activity before responding.
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Decision Cards"
          subtitle="Structured outputs generated dynamically from current context."
          action={
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-300">
              {decisionLoading ? "Refreshing" : "Structured"}
            </span>
          }
        >
          <div className="space-y-4">
            {mergedDecisions.map((decision, index) => (
              <div
                key={decision.id}
                className={`rounded-[28px] border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-5 ${
                  index < autonomousDecisions.length ? "live-pulse" : ""
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="max-w-2xl">
                    <h3 className="text-lg font-semibold text-white">{decision.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-300">
                      {decision.explanation}
                    </p>
                  </div>
                  <span className="rounded-full border border-rose-300/15 bg-rose-300/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-rose-200">
                    {decision.priority} Priority
                  </span>
                </div>

                <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Action</p>
                  <p className="mt-2 text-sm leading-6 text-slate-200">{decision.action}</p>
                </div>

                {decision.execution ? (
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <span className="rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-sky-100">
                      {decision.execution.kind === "github-issue"
                        ? "Create GitHub Issue"
                        : decision.execution.kind === "vercel-redeploy"
                          ? "Re-deploy Project"
                          : "Send Alert"}
                    </span>
                    <button
                      onClick={() => void executeDecision(decision)}
                      disabled={runningAction === decision.id}
                      className="rounded-2xl bg-white px-4 py-2 text-sm font-medium text-slate-950 transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {runningAction === decision.id ? "Executing..." : "Execute"}
                    </button>
                  </div>
                ) : null}

                {decisionFeedback[decision.id] ? (
                  <div className="mt-4 rounded-2xl border border-emerald-300/15 bg-emerald-300/10 px-4 py-3 text-sm text-emerald-100">
                    {decisionFeedback[decision.id]}
                  </div>
                ) : null}

                {index < autonomousDecisions.length ? (
                  <p className="mt-4 text-[11px] uppercase tracking-[0.22em] text-emerald-200/80">
                    Generated by autonomous mode
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Action Panel"
          subtitle="Simulate mission-critical execution from the AI control surface."
        >
          <div className="grid gap-3 sm:grid-cols-3">
            {["Create GitHub Issue", "Fix Deployment", "Run Analysis"].map((action) => (
              <button
                key={action}
                onClick={() => simulateAction(action)}
                disabled={Boolean(runningAction)}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-sm font-medium text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {action}
              </button>
            ))}
          </div>

          <div className="mt-5 rounded-[28px] border border-sky-300/10 bg-black/20 p-5">
            <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Execution Log</p>
            <p className="mt-3 text-sm leading-6 text-slate-200">{actionLog}</p>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
