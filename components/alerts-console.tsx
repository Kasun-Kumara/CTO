"use client";

import { useMemo, useState } from "react";
import { SectionCard } from "./app-shell";
import {
  useAutonomousMode,
  type AlertItem,
  type AlertType,
  type Severity
} from "./autonomous-mode-provider";

const alertsSeed: AlertItem[] = [
  {
    id: "alt_01",
    type: "Critical errors",
    title: "Webhook retry failures exceeded recovery threshold",
    severity: "Critical",
    timestamp: "3 min ago",
    aiExplanation:
      "Billing and CRM webhook retries are failing faster than the queue can drain. If untreated, downstream state will drift and revenue attribution will become unreliable.",
    suggestedAction:
      "Pause low-priority retries, inspect dead-letter events, and route the billing-linked failures to the platform reliability owner."
  },
  {
    id: "alt_02",
    type: "Performance issues",
    title: "API latency increased by 40% in primary region",
    severity: "Warning",
    timestamp: "11 min ago",
    aiExplanation:
      "Background AI workloads overlapped with customer traffic and saturated compute during a high-demand window, pushing response times above target.",
    suggestedAction:
      "Shift batch work to off-peak capacity, scale the hot path service tier, and add cache protection to the most expensive routes."
  },
  {
    id: "alt_03",
    type: "Security warnings",
    title: "Environment drift detected in staging auth rules",
    severity: "Warning",
    timestamp: "24 min ago",
    aiExplanation:
      "A staging authentication rule diverged from the reviewed baseline. There is no active breach signal, but the drift increases release-time security risk.",
    suggestedAction:
      "Reconcile staging against policy, re-run config validation, and block promotion until the auth diff is resolved."
  },
  {
    id: "alt_04",
    type: "Revenue drops",
    title: "Revenue dropped 18% after pricing deploy",
    severity: "Critical",
    timestamp: "39 min ago",
    aiExplanation:
      "Checkout friction increased immediately after the pricing experiment rollout, reducing conversion in the startup segment while enterprise demand stayed stable.",
    suggestedAction:
      "Rollback the pricing exposure change, verify upgrade flow health, and compare conversion by release cohort before reintroducing the experiment."
  },
  {
    id: "alt_05",
    type: "Performance issues",
    title: "Mobile landing performance recovered after payload trim",
    severity: "Info",
    timestamp: "1 hour ago",
    aiExplanation:
      "The latest front-end optimization lowered mobile render cost and reduced bounce pressure. This alert is informational and confirms the mitigation is working.",
    suggestedAction:
      "Keep monitoring mobile conversion and use the optimization pattern on other acquisition surfaces."
  }
];

function severityTone(severity: Severity) {
  if (severity === "Critical") {
    return "border-rose-300/20 bg-rose-300/10 text-rose-200";
  }

  if (severity === "Warning") {
    return "border-amber-300/20 bg-amber-300/10 text-amber-200";
  }

  return "border-sky-300/20 bg-sky-300/10 text-sky-200";
}

function typeTone(type: AlertType) {
  if (type === "Critical errors") {
    return "border-rose-300/15 bg-rose-300/5";
  }

  if (type === "Performance issues") {
    return "border-sky-300/15 bg-sky-300/5";
  }

  if (type === "Security warnings") {
    return "border-amber-300/15 bg-amber-300/5";
  }

  return "border-violet-300/15 bg-violet-300/5";
}

export function AlertsConsole() {
  const [resolvedSeedIds, setResolvedSeedIds] = useState<string[]>([]);
  const [actionLog, setActionLog] = useState(
    "Incident commander ready. Choose Resolve or Let AI handle to update the queue."
  );
  const { autonomousAlerts, removeAutonomousAlert, enabled } = useAutonomousMode();

  const alerts = useMemo(
    () => [
      ...autonomousAlerts,
      ...alertsSeed.filter((alert) => !resolvedSeedIds.includes(alert.id))
    ],
    [autonomousAlerts, resolvedSeedIds]
  );

  const summary = useMemo(() => {
    const critical = alerts.filter((alert) => alert.severity === "Critical").length;
    const warning = alerts.filter((alert) => alert.severity === "Warning").length;
    const info = alerts.filter((alert) => alert.severity === "Info").length;

    return { critical, warning, info };
  }, [alerts]);

  const runAction = (alert: AlertItem, mode: "resolve" | "ai") => {
    if (alert.autonomous) {
      removeAutonomousAlert(alert.id);
    } else {
      setResolvedSeedIds((current) => [...current, alert.id]);
    }

    if (mode === "resolve") {
      setActionLog(
        `Resolved: ${alert.title}. Incident state updated, stakeholder notification assumed sent, and the alert was removed from the active queue.`
      );
      return;
    }

    setActionLog(
      `AI handling engaged for ${alert.title}. The system applied the suggested action, opened a remediation workflow, and removed the alert from the active queue.`
    );
  };

  return (
    <div className="space-y-4">
      <section className="glass relative overflow-hidden rounded-[28px] p-6">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-400/10 via-transparent to-violet-500/10" />
        <div className="relative">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
                Incident Management System
              </p>
              <h3 className="mt-3 max-w-3xl text-3xl font-semibold leading-tight sm:text-4xl">
                Active alerts, AI triage, and operator response flows for real-time system health.
              </h3>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300">
                This queue brings together critical errors, performance degradation, security concerns, and revenue-impacting incidents into one command surface.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-rose-300/15 bg-rose-300/10 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.2em] text-rose-200/70">Critical</p>
                <p className="mt-2 text-2xl font-semibold text-white">{summary.critical}</p>
              </div>
              <div className="rounded-2xl border border-amber-300/15 bg-amber-300/10 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.2em] text-amber-200/70">Warning</p>
                <p className="mt-2 text-2xl font-semibold text-white">{summary.warning}</p>
              </div>
              <div className="rounded-2xl border border-sky-300/15 bg-sky-300/10 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.2em] text-sky-100/70">Info</p>
                <p className="mt-2 text-2xl font-semibold text-white">{summary.info}</p>
              </div>
            </div>
          </div>

          {enabled ? (
            <div className="mt-5 rounded-2xl border border-emerald-300/20 bg-emerald-300/10 px-4 py-3 text-sm text-emerald-100 live-pulse">
              AI CTO is actively managing your startup and can open new incidents automatically as fresh anomalies appear.
            </div>
          ) : null}
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <SectionCard
          title="Active Alert Queue"
          subtitle="Severity-coded incidents with AI explanation and operator actions."
        >
          <div className="space-y-4">
            {alerts.length === 0 ? (
              <div className="rounded-[28px] border border-emerald-300/10 bg-emerald-300/5 p-6">
                <p className="text-lg font-semibold text-white">All alerts cleared</p>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  No active incidents remain in the queue. Continue monitoring automated health checks and AI anomaly signals.
                </p>
              </div>
            ) : (
              alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`rounded-[28px] border p-5 ${typeTone(alert.type)} ${
                    alert.autonomous ? "auto-scan" : ""
                  }`}
                >
                  <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                    <div className="max-w-2xl">
                      <div className="flex flex-wrap items-center gap-3">
                        <h4 className="text-lg font-semibold text-white">{alert.title}</h4>
                        <span
                          className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.2em] ${severityTone(alert.severity)}`}
                        >
                          {alert.severity}
                        </span>
                      </div>
                      <p className="mt-3 text-sm text-slate-400">
                        {alert.type} · {alert.timestamp}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-right">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Alert ID</p>
                      <p className="mt-2 text-base font-semibold text-white">{alert.id}</p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 xl:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                        AI Explanation
                      </p>
                      <p className="mt-2 text-sm leading-6 text-slate-200">
                        {alert.aiExplanation}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                        Suggested Action
                      </p>
                      <p className="mt-2 text-sm leading-6 text-slate-200">
                        {alert.suggestedAction}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <button
                      onClick={() => runAction(alert, "resolve")}
                      className="rounded-2xl bg-white px-4 py-3 text-sm font-medium text-slate-950 transition hover:scale-[1.01]"
                    >
                      Resolve
                    </button>
                    <button
                      onClick={() => runAction(alert, "ai")}
                      className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10"
                    >
                      Let AI handle
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </SectionCard>

        <div className="space-y-4">
          <SectionCard
            title="Incident Playbook"
            subtitle="AI-guided operating posture for the current alert mix."
          >
            <div className="space-y-3">
              {[
                "Escalate revenue-impacting incidents before secondary UX regressions mask the root cause.",
                "Treat webhook and billing failures as cross-functional incidents because they affect both product state and reporting trust.",
                "Stabilize configuration drift before the next deployment window to prevent avoidable security escalation."
              ].map((item) => (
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
            title="Response Log"
            subtitle="Operator and AI response feedback from the active queue."
          >
            <div className="rounded-[28px] border border-white/10 bg-black/20 p-5">
              <p className="text-sm leading-6 text-slate-200">{actionLog}</p>
            </div>
          </SectionCard>
        </div>
      </section>
    </div>
  );
}
