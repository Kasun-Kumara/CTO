"use client";

import { useMemo, useState } from "react";
import { SectionCard } from "./app-shell";

type FilterKey = "24h" | "7d" | "30d";
type ImpactLevel = "High" | "Medium" | "Low";
type InsightGroup =
  | "Performance Insights"
  | "Revenue Insights"
  | "User Behavior Insights"
  | "Risk Alerts";

type Insight = {
  title: string;
  description: string;
  impact: ImpactLevel;
  suggestedFix: string;
  anomaly: "spike" | "drop";
  delta: string;
  metricLabel: string;
  series: number[];
};

const filters: { key: FilterKey; label: string }[] = [
  { key: "24h", label: "Last 24h" },
  { key: "7d", label: "Last 7 days" },
  { key: "30d", label: "Last 30 days" }
];

const insightData: Record<FilterKey, Record<InsightGroup, Insight[]>> = {
  "24h": {
    "Performance Insights": [
      {
        title: "API latency increased by 40%",
        description:
          "Inference and billing endpoints slowed after a background job surge, causing visible delays for dashboard and checkout actions.",
        impact: "High",
        suggestedFix:
          "Rate-limit batch workloads, isolate background workers, and add caching to the top latency path.",
        anomaly: "spike",
        delta: "+40%",
        metricLabel: "Latency Spike",
        series: [28, 34, 31, 38, 44, 52, 67, 81, 74, 62, 58, 49]
      },
      {
        title: "CPU saturation forming in one region",
        description:
          "Traffic concentration in the primary region is pushing compute utilization close to the threshold where response times become unstable.",
        impact: "Medium",
        suggestedFix:
          "Shift non-critical workloads to a secondary region and pre-scale the hot service tier.",
        anomaly: "spike",
        delta: "+22%",
        metricLabel: "Utilization",
        series: [30, 32, 37, 41, 43, 45, 58, 64, 70, 68, 61, 59]
      }
    ],
    "Revenue Insights": [
      {
        title: "Checkout bug causing 12% drop in conversions",
        description:
          "A broken state transition between pricing selection and checkout session creation is causing self-serve users to abandon before payment begins.",
        impact: "High",
        suggestedFix:
          "Rollback the experiment path, repair checkout session creation, and re-measure conversion by deploy cohort.",
        anomaly: "drop",
        delta: "-12%",
        metricLabel: "Conversion Loss",
        series: [84, 86, 88, 86, 81, 73, 61, 63, 66, 68, 69, 71]
      },
      {
        title: "Enterprise expansion slowed in the last 6 hours",
        description:
          "New demand looks stable, but existing account expansion softened as payment retries stacked up for annual upgrade flows.",
        impact: "Medium",
        suggestedFix:
          "Trigger account-owner outreach for failed retries and monitor assisted recovery conversion.",
        anomaly: "drop",
        delta: "-9%",
        metricLabel: "Expansion",
        series: [70, 72, 73, 74, 73, 68, 64, 61, 58, 57, 59, 62]
      }
    ],
    "User Behavior Insights": [
      {
        title: "Slow API response affecting user retention",
        description:
          "Response time on project creation and dashboard hydration is rising enough to delay the first successful user action for newly activated teams.",
        impact: "High",
        suggestedFix:
          "Isolate background jobs, cache startup queries, and prioritize latency-sensitive endpoints used in onboarding.",
        anomaly: "spike",
        delta: "+38%",
        metricLabel: "API Delay",
        series: [29, 33, 36, 39, 42, 48, 59, 66, 72, 69, 64, 58]
      },
      {
        title: "Power users are exploring fewer advanced features",
        description:
          "Session paths show expert users concentrating on core workflows and skipping recently shipped productivity tools.",
        impact: "Low",
        suggestedFix:
          "Add contextual prompts in power-user surfaces and expose advanced tools with clearer entry points.",
        anomaly: "drop",
        delta: "-12%",
        metricLabel: "Feature Depth",
        series: [66, 68, 69, 67, 65, 61, 58, 56, 54, 53, 55, 57]
      }
    ],
    "Risk Alerts": [
      {
        title: "Error burst detected in webhook retries",
        description:
          "Webhook delivery failures are rising faster than the retry queue can drain, increasing downstream billing and CRM sync risk.",
        impact: "High",
        suggestedFix:
          "Pause low-priority retry classes, inspect dead-letter events, and raise alert thresholds for billing-linked failures.",
        anomaly: "spike",
        delta: "+33%",
        metricLabel: "Error Burst",
        series: [19, 18, 21, 24, 22, 29, 36, 44, 58, 63, 57, 46]
      },
      {
        title: "Security confidence dipped after config drift",
        description:
          "A non-production auth rule leaked into staging and increased the probability of mistaken rollout if left unresolved.",
        impact: "Medium",
        suggestedFix:
          "Reconcile environment configs, re-run policy validation, and lock drift-sensitive settings behind review gates.",
        anomaly: "drop",
        delta: "-14%",
        metricLabel: "Confidence",
        series: [82, 83, 84, 84, 81, 77, 73, 71, 69, 70, 72, 74]
      }
    ]
  },
  "7d": {
    "Performance Insights": [
      {
        title: "Background workloads are creating periodic latency spikes",
        description:
          "Every evening, AI batch jobs overlap with user traffic and push the API into a slower response band.",
        impact: "High",
        suggestedFix:
          "Move scheduled inference to off-peak windows and add workload-aware autoscaling.",
        anomaly: "spike",
        delta: "+31%",
        metricLabel: "Weekly Latency",
        series: [32, 35, 37, 45, 43, 59, 71]
      },
      {
        title: "Cache efficiency weakened after a routing change",
        description:
          "A broader set of requests is bypassing warm cache paths, increasing database pressure during high-load periods.",
        impact: "Medium",
        suggestedFix:
          "Reintroduce cache-friendly route normalization and track hit-rate regression by endpoint family.",
        anomaly: "drop",
        delta: "-16%",
        metricLabel: "Cache Hit Rate",
        series: [78, 77, 74, 71, 68, 66, 64]
      }
    ],
    "Revenue Insights": [
      {
        title: "Revenue dipped after the latest deployment window",
        description:
          "The biggest decline came from self-serve upgrade flows, while enterprise renewals stayed relatively stable.",
        impact: "High",
        suggestedFix:
          "Audit self-serve checkout regressions first, then compare pricing experiment exposure by segment.",
        anomaly: "drop",
        delta: "-18%",
        metricLabel: "Weekly Revenue",
        series: [91, 88, 86, 82, 76, 71, 74]
      },
      {
        title: "Upsell conversion improved where onboarding was assisted",
        description:
          "Teams that received contextual product guidance converted better than the baseline cohort over the past week.",
        impact: "Medium",
        suggestedFix:
          "Expand assisted onboarding to more high-intent accounts and monitor expansion conversion.",
        anomaly: "spike",
        delta: "+11%",
        metricLabel: "Upsell Lift",
        series: [48, 51, 53, 56, 58, 61, 64]
      }
    ],
    "User Behavior Insights": [
      {
        title: "Mobile bounce stayed elevated all week",
        description:
          "Traffic quality is unchanged, but performance and signup friction on smaller screens are suppressing deeper engagement.",
        impact: "High",
        suggestedFix:
          "Prioritize mobile performance work and simplify the initial form completion path.",
        anomaly: "spike",
        delta: "+19%",
        metricLabel: "Mobile Bounce",
        series: [51, 54, 58, 60, 63, 65, 67]
      },
      {
        title: "Team invite completion lagged in collaborative accounts",
        description:
          "Users are activating individually but not consistently inviting teammates, which slows expansion potential.",
        impact: "Medium",
        suggestedFix:
          "Add a clearer post-activation invite prompt and test incentives for collaborative setup.",
        anomaly: "drop",
        delta: "-15%",
        metricLabel: "Invite Rate",
        series: [72, 70, 69, 66, 64, 61, 59]
      }
    ],
    "Risk Alerts": [
      {
        title: "Incident likelihood rose around deployment windows",
        description:
          "Most instability is clustering in the first hour after release, where logs and rollback context are still fragmented.",
        impact: "High",
        suggestedFix:
          "Introduce an AI release scorecard and automatically gate deployments when anomaly signals stack.",
        anomaly: "spike",
        delta: "+24%",
        metricLabel: "Incident Risk",
        series: [33, 36, 35, 47, 51, 57, 61]
      },
      {
        title: "Credential rotation compliance slipped",
        description:
          "A few internal services have crossed the preferred key rotation window, increasing avoidable security exposure.",
        impact: "Medium",
        suggestedFix:
          "Automate key rotation reminders and add a blocking policy for aging secrets in sensitive services.",
        anomaly: "drop",
        delta: "-10%",
        metricLabel: "Compliance",
        series: [84, 83, 82, 80, 79, 77, 76]
      }
    ]
  },
  "30d": {
    "Performance Insights": [
      {
        title: "Latency trend is structurally drifting upward",
        description:
          "The 30-day view shows gradual performance regression, suggesting the problem is architectural rather than isolated to one incident.",
        impact: "High",
        suggestedFix:
          "Refactor the hottest API path, add persistent caching, and split real-time from batch workloads.",
        anomaly: "spike",
        delta: "+26%",
        metricLabel: "30-Day Latency",
        series: [31, 34, 37, 39, 43, 47, 52, 56, 59, 63]
      },
      {
        title: "Database load grew faster than traffic",
        description:
          "Query cost per active user is rising, which points to efficiency loss rather than simple growth pressure.",
        impact: "Medium",
        suggestedFix:
          "Index high-volume queries, reduce repeated fetches, and introduce workload-specific read paths.",
        anomaly: "spike",
        delta: "+21%",
        metricLabel: "DB Pressure",
        series: [29, 31, 36, 38, 41, 46, 49, 54, 57, 60]
      }
    ],
    "Revenue Insights": [
      {
        title: "Revenue quality weakened despite healthy top-line demand",
        description:
          "Acquisition stayed strong over the month, but monetization efficiency fell because more users stalled before paid activation.",
        impact: "High",
        suggestedFix:
          "Improve time-to-value, stabilize checkout friction, and retarget high-intent accounts that stalled.",
        anomaly: "drop",
        delta: "-13%",
        metricLabel: "Monetization",
        series: [88, 86, 84, 82, 79, 77, 75, 74, 73, 72]
      },
      {
        title: "Retention-backed expansion is the clearest growth lever",
        description:
          "Accounts that adopt two or more core workflows expand at a much better rate than acquisition-only wins.",
        impact: "Medium",
        suggestedFix:
          "Build nudges and lifecycle messaging around second-workflow adoption during the first month.",
        anomaly: "spike",
        delta: "+14%",
        metricLabel: "Expansion Quality",
        series: [39, 41, 42, 46, 49, 53, 57, 61, 63, 66]
      }
    ],
    "User Behavior Insights": [
      {
        title: "Mobile sessions underperform desktop across the full funnel",
        description:
          "The monthly pattern confirms this is not a short-lived anomaly. Mobile users are consistently experiencing more friction.",
        impact: "High",
        suggestedFix:
          "Treat mobile optimization as a top product initiative and rebuild the first-run experience for smaller screens.",
        anomaly: "drop",
        delta: "-17%",
        metricLabel: "Mobile Conversion",
        series: [71, 69, 67, 65, 63, 61, 58, 56, 55, 54]
      },
      {
        title: "Feature adoption is clustering around one core use case",
        description:
          "Users are getting value, but the product is not yet broadening into adjacent workflows at the desired pace.",
        impact: "Low",
        suggestedFix:
          "Create intelligent prompts that expand users into complementary features after first success.",
        anomaly: "drop",
        delta: "-8%",
        metricLabel: "Breadth of Use",
        series: [64, 63, 62, 61, 60, 59, 58, 58, 57, 56]
      }
    ],
    "Risk Alerts": [
      {
        title: "Operational risk accumulates after each fast release cycle",
        description:
          "Shipping velocity is strong, but release complexity is compounding without the same increase in automated safeguards.",
        impact: "High",
        suggestedFix:
          "Invest in pre-deploy AI risk scoring, rollback automation, and tighter anomaly correlation.",
        anomaly: "spike",
        delta: "+29%",
        metricLabel: "Operational Risk",
        series: [34, 36, 39, 42, 45, 48, 52, 57, 61, 66]
      },
      {
        title: "Security posture is stable but sensitive to config drift",
        description:
          "There is no active breach signal, though environment inconsistencies remain the most likely preventable failure mode.",
        impact: "Medium",
        suggestedFix:
          "Introduce policy enforcement for environment drift and continuous validation for release-time config changes.",
        anomaly: "drop",
        delta: "-6%",
        metricLabel: "Security Posture",
        series: [88, 87, 87, 86, 85, 84, 83, 83, 82, 82]
      }
    ]
  }
};

function toneForImpact(impact: ImpactLevel) {
  if (impact === "High") {
    return "border-rose-300/20 bg-rose-300/10 text-rose-200";
  }

  if (impact === "Medium") {
    return "border-amber-300/20 bg-amber-300/10 text-amber-200";
  }

  return "border-emerald-300/20 bg-emerald-300/10 text-emerald-200";
}

function toneForAnomaly(anomaly: "spike" | "drop") {
  return anomaly === "spike"
    ? "from-sky-400 via-cyan-300 to-white"
    : "from-violet-500 via-fuchsia-400 to-white";
}

function MiniSeries({
  values,
  anomaly
}: {
  values: number[];
  anomaly: "spike" | "drop";
}) {
  return (
    <div className="flex h-24 items-end gap-1.5 rounded-2xl border border-white/10 bg-black/20 p-3">
      {values.map((value, index) => (
        <div key={`${value}-${index}`} className="flex h-full flex-1 items-end">
          <div
            className={`chart-glow w-full rounded-full bg-gradient-to-t ${toneForAnomaly(anomaly)}`}
            style={{ height: `${value}%` }}
          />
        </div>
      ))}
    </div>
  );
}

export function InsightsConsole() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>("24h");

  const groups = useMemo(() => insightData[activeFilter], [activeFilter]);
  const totalInsights = Object.values(groups).reduce((sum, items) => sum + items.length, 0);
  const highImpact = Object.values(groups)
    .flat()
    .filter((insight) => insight.impact === "High").length;

  return (
    <div className="space-y-4">
      <section className="glass relative overflow-hidden rounded-[28px] p-6">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-400/10 via-transparent to-violet-500/10" />
        <div className="relative">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
                Intelligent Analytics System
              </p>
              <h3 className="mt-3 max-w-3xl text-3xl font-semibold leading-tight sm:text-4xl">
                AI-curated insight streams across performance, revenue, user behavior, and operational risk.
              </h3>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300">
                The system highlights anomalies, prioritizes impact, and recommends the next corrective move before metrics drift into incidents.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Tracked Signals</p>
                <p className="mt-2 text-2xl font-semibold text-white">{totalInsights}</p>
              </div>
              <div className="rounded-2xl border border-rose-300/15 bg-rose-300/10 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.2em] text-rose-200/70">High Impact</p>
                <p className="mt-2 text-2xl font-semibold text-white">{highImpact}</p>
              </div>
              <div className="rounded-2xl border border-sky-300/15 bg-sky-300/10 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.2em] text-sky-100/70">Window</p>
                <p className="mt-2 text-lg font-semibold text-white">
                  {filters.find((filter) => filter.key === activeFilter)?.label}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {filters.map((filter) => (
              <button
                key={filter.key}
                onClick={() => setActiveFilter(filter.key)}
                className={`rounded-full border px-4 py-2 text-sm transition ${
                  activeFilter === filter.key
                    ? "border-sky-300/30 bg-sky-300/10 text-sky-100"
                    : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        {Object.entries(groups).map(([groupTitle, insights]) => (
          <SectionCard
            key={groupTitle}
            title={groupTitle}
            subtitle="AI-ranked anomalies, narrative analysis, and suggested corrective actions."
          >
            <div className="space-y-4">
              {insights.map((insight) => (
                <div
                  key={insight.title}
                  className="rounded-[28px] border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-5"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="max-w-2xl">
                      <div className="flex flex-wrap items-center gap-3">
                        <h4 className="text-lg font-semibold text-white">{insight.title}</h4>
                        <span
                          className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.2em] ${toneForImpact(insight.impact)}`}
                        >
                          {insight.impact} Impact
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-slate-300">
                        {insight.description}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-right">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                        {insight.metricLabel}
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-white">{insight.delta}</p>
                      <p
                        className={`mt-1 text-xs uppercase tracking-[0.18em] ${
                          insight.anomaly === "spike" ? "text-sky-200" : "text-violet-200"
                        }`}
                      >
                        {insight.anomaly === "spike" ? "Anomaly Spike" : "Anomaly Drop"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5">
                    <MiniSeries values={insight.series} anomaly={insight.anomaly} />
                  </div>

                  <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                      Suggested Fix
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-200">
                      {insight.suggestedFix}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        ))}
      </section>
    </div>
  );
}
