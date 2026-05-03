"use client";

import { useMemo, useState } from "react";
import { SectionCard } from "./app-shell";

type FilterKey = "24h" | "7d" | "30d";
type MetricKey = "traffic" | "revenue" | "conversion" | "errors";

type Insight = {
  text: string;
  tone: "sky" | "violet" | "rose";
};

type MetricSeries = {
  label: string;
  suffix: string;
  color: string;
  values: number[];
  anomalyIndex: number;
  anomalyLabel: string;
  anomalyKind: "spike" | "drop";
  insight: Insight;
};

const filters: { key: FilterKey; label: string }[] = [
  { key: "24h", label: "24h" },
  { key: "7d", label: "7d" },
  { key: "30d", label: "30d" }
];

const metricsData: Record<FilterKey, Record<MetricKey, MetricSeries>> = {
  "24h": {
    traffic: {
      label: "Traffic",
      suffix: "K visits",
      color: "#7dd3fc",
      values: [42, 48, 51, 57, 61, 74, 92, 86, 72, 67, 63, 58],
      anomalyIndex: 6,
      anomalyLabel: "Campaign Spike",
      anomalyKind: "spike",
      insight: {
        text: "Traffic spike caused by campaign",
        tone: "sky"
      }
    },
    revenue: {
      label: "Revenue",
      suffix: "K USD",
      color: "#a78bfa",
      values: [68, 70, 71, 69, 65, 61, 54, 57, 59, 60, 63, 66],
      anomalyIndex: 6,
      anomalyLabel: "Checkout Regression",
      anomalyKind: "drop",
      insight: {
        text: "Revenue softened after checkout issue",
        tone: "violet"
      }
    },
    conversion: {
      label: "Conversion Rate",
      suffix: "%",
      color: "#34d399",
      values: [4.7, 4.9, 5.0, 5.2, 5.1, 4.8, 4.1, 4.2, 4.4, 4.5, 4.6, 4.8],
      anomalyIndex: 6,
      anomalyLabel: "Conversion Drop",
      anomalyKind: "drop",
      insight: {
        text: "Conversion drop due to checkout issue",
        tone: "rose"
      }
    },
    errors: {
      label: "Error Rate",
      suffix: "%",
      color: "#fb7185",
      values: [0.12, 0.14, 0.16, 0.18, 0.19, 0.23, 0.37, 0.31, 0.26, 0.22, 0.2, 0.18],
      anomalyIndex: 6,
      anomalyLabel: "API Error Burst",
      anomalyKind: "spike",
      insight: {
        text: "Error burst aligned with deploy and retry queue pressure",
        tone: "rose"
      }
    }
  },
  "7d": {
    traffic: {
      label: "Traffic",
      suffix: "K visits",
      color: "#7dd3fc",
      values: [58, 61, 66, 71, 88, 77, 73],
      anomalyIndex: 4,
      anomalyLabel: "Campaign Lift",
      anomalyKind: "spike",
      insight: {
        text: "Traffic spike caused by campaign",
        tone: "sky"
      }
    },
    revenue: {
      label: "Revenue",
      suffix: "K USD",
      color: "#a78bfa",
      values: [74, 72, 70, 68, 61, 58, 62],
      anomalyIndex: 4,
      anomalyLabel: "Revenue Dip",
      anomalyKind: "drop",
      insight: {
        text: "Revenue dropped after deploy-induced friction in checkout",
        tone: "violet"
      }
    },
    conversion: {
      label: "Conversion Rate",
      suffix: "%",
      color: "#34d399",
      values: [5.2, 5.1, 5.0, 4.9, 4.3, 4.4, 4.6],
      anomalyIndex: 4,
      anomalyLabel: "Funnel Break",
      anomalyKind: "drop",
      insight: {
        text: "Conversion weakness concentrated in the pricing and payment path",
        tone: "rose"
      }
    },
    errors: {
      label: "Error Rate",
      suffix: "%",
      color: "#fb7185",
      values: [0.14, 0.16, 0.17, 0.19, 0.29, 0.24, 0.2],
      anomalyIndex: 4,
      anomalyLabel: "Retry Queue Surge",
      anomalyKind: "spike",
      insight: {
        text: "Error spike followed retry queue buildup during release window",
        tone: "rose"
      }
    }
  },
  "30d": {
    traffic: {
      label: "Traffic",
      suffix: "K visits",
      color: "#7dd3fc",
      values: [46, 48, 51, 56, 61, 66, 72, 79, 85, 92],
      anomalyIndex: 8,
      anomalyLabel: "Growth Wave",
      anomalyKind: "spike",
      insight: {
        text: "Traffic growth accelerated as campaigns and referrals compounded",
        tone: "sky"
      }
    },
    revenue: {
      label: "Revenue",
      suffix: "K USD",
      color: "#a78bfa",
      values: [81, 80, 78, 76, 74, 71, 67, 63, 64, 68],
      anomalyIndex: 7,
      anomalyLabel: "Monetization Drift",
      anomalyKind: "drop",
      insight: {
        text: "Revenue lagged traffic growth because monetization efficiency slipped",
        tone: "violet"
      }
    },
    conversion: {
      label: "Conversion Rate",
      suffix: "%",
      color: "#34d399",
      values: [5.4, 5.3, 5.2, 5.0, 4.9, 4.8, 4.6, 4.4, 4.5, 4.7],
      anomalyIndex: 7,
      anomalyLabel: "Checkout Drag",
      anomalyKind: "drop",
      insight: {
        text: "Conversion rate trended down as checkout and mobile friction accumulated",
        tone: "rose"
      }
    },
    errors: {
      label: "Error Rate",
      suffix: "%",
      color: "#fb7185",
      values: [0.11, 0.12, 0.13, 0.14, 0.16, 0.17, 0.2, 0.23, 0.21, 0.19],
      anomalyIndex: 7,
      anomalyLabel: "Stability Drift",
      anomalyKind: "spike",
      insight: {
        text: "Error rate rose gradually, suggesting structural reliability debt",
        tone: "rose"
      }
    }
  }
};

function insightTone(tone: Insight["tone"]) {
  if (tone === "sky") {
    return "border-sky-300/20 bg-sky-300/10 text-sky-100";
  }

  if (tone === "violet") {
    return "border-violet-300/20 bg-violet-300/10 text-violet-100";
  }

  return "border-rose-300/20 bg-rose-300/10 text-rose-100";
}

function MetricChart({
  data,
  index,
  onHover,
  hoveredIndex
}: {
  data: MetricSeries;
  index: number;
  onHover: (value: number | null) => void;
  hoveredIndex: number | null;
}) {
  const max = Math.max(...data.values);
  const min = Math.min(...data.values);
  const range = max - min || 1;
  const width = 560;
  const height = 220;

  const points = data.values
    .map((value, pointIndex) => {
      const x = (pointIndex / (data.values.length - 1 || 1)) * (width - 40) + 20;
      const y = height - ((value - min) / range) * 150 - 30;
      return `${x},${y}`;
    })
    .join(" ");

  const areaPath = `${points} ${width - 20},${height} 20,${height}`;

  return (
    <div className="relative">
      <div
        className={`mb-4 inline-flex rounded-full border px-3 py-1 text-xs uppercase tracking-[0.2em] ${insightTone(data.insight.tone)}`}
      >
        {data.insight.text}
      </div>

      <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-black/20 p-4">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.05),transparent_30%)]" />
        <svg viewBox={`0 0 ${width} ${height}`} className="h-[260px] w-full">
          <defs>
            <linearGradient id={`line-${index}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={data.color} />
              <stop offset="100%" stopColor="#ffffff" />
            </linearGradient>
            <linearGradient id={`fill-${index}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={`${data.color}66`} />
              <stop offset="100%" stopColor={`${data.color}05`} />
            </linearGradient>
          </defs>

          {[40, 90, 140, 190].map((y) => (
            <line key={y} x1="20" y1={y} x2={width - 20} y2={y} stroke="rgba(255,255,255,0.08)" />
          ))}

          <polygon
            points={areaPath}
            fill={`url(#fill-${index})`}
            className="transition-all duration-700 ease-out"
          />
          <polyline
            fill="none"
            stroke={`url(#line-${index})`}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
            className="chart-glow transition-all duration-700 ease-out"
          />

          {data.values.map((value, pointIndex) => {
            const x = (pointIndex / (data.values.length - 1 || 1)) * (width - 40) + 20;
            const y = height - ((value - min) / range) * 150 - 30;
            const isAnomaly = pointIndex === data.anomalyIndex;
            const isHovered = hoveredIndex === pointIndex;

            return (
              <g key={`${data.label}-${pointIndex}`}>
                {isAnomaly ? (
                  <>
                    <line
                      x1={x}
                      y1="18"
                      x2={x}
                      y2={height - 6}
                      stroke={data.anomalyKind === "spike" ? "#7dd3fc" : "#fb7185"}
                      strokeDasharray="6 6"
                      opacity="0.6"
                    />
                    <rect
                      x={x - 58}
                      y="6"
                      rx="10"
                      width="116"
                      height="24"
                      fill={data.anomalyKind === "spike" ? "rgba(125,211,252,0.16)" : "rgba(251,113,133,0.16)"}
                    />
                    <text
                      x={x}
                      y="22"
                      textAnchor="middle"
                      fontSize="10"
                      fill={data.anomalyKind === "spike" ? "#d8f4ff" : "#ffe0e7"}
                      style={{ letterSpacing: "0.18em", textTransform: "uppercase" }}
                    >
                      {data.anomalyLabel}
                    </text>
                  </>
                ) : null}

                <circle
                  cx={x}
                  cy={y}
                  r={isHovered ? 7 : isAnomaly ? 6 : 4.5}
                  fill={isAnomaly ? (data.anomalyKind === "spike" ? "#7dd3fc" : "#fb7185") : "#ffffff"}
                  className="transition-all duration-200"
                />
                <circle
                  cx={x}
                  cy={y}
                  r="14"
                  fill="transparent"
                  onMouseEnter={() => onHover(pointIndex)}
                  onMouseLeave={() => onHover(null)}
                />
              </g>
            );
          })}
        </svg>

        {hoveredIndex !== null ? (
          <div className="absolute right-4 top-4 rounded-2xl border border-white/10 bg-slate-950/90 px-4 py-3 text-sm shadow-soft">
            <p className="text-slate-400">{data.label}</p>
            <p className="mt-1 font-semibold text-white">
              {data.values[hoveredIndex]}
              {data.suffix}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function MetricsConsole() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>("24h");
  const [hoverState, setHoverState] = useState<Record<MetricKey, number | null>>({
    traffic: null,
    revenue: null,
    conversion: null,
    errors: null
  });

  const metrics = useMemo(() => metricsData[activeFilter], [activeFilter]);

  return (
    <div className="space-y-4">
      <section className="glass relative overflow-hidden rounded-[28px] p-6">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-400/10 via-transparent to-violet-500/10" />
        <div className="relative">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
                Interactive Analytics Matrix
              </p>
              <h3 className="mt-3 max-w-3xl text-3xl font-semibold leading-tight sm:text-4xl">
                High-fidelity metric monitoring with AI annotations, hover diagnostics, and anomaly focus.
              </h3>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300">
                Compare movement across traffic, revenue, conversion, and error rate with graph-native insights that explain what changed and why it matters.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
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
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <SectionCard
          title="Traffic"
          subtitle="Acquisition and campaign response with anomaly overlays."
        >
          <MetricChart
            data={metrics.traffic}
            index={0}
            hoveredIndex={hoverState.traffic}
            onHover={(value) =>
              setHoverState((current) => ({ ...current, traffic: value }))
            }
          />
        </SectionCard>

        <SectionCard
          title="Revenue"
          subtitle="Monetization behavior with drop detection and recovery context."
        >
          <MetricChart
            data={metrics.revenue}
            index={1}
            hoveredIndex={hoverState.revenue}
            onHover={(value) =>
              setHoverState((current) => ({ ...current, revenue: value }))
            }
          />
        </SectionCard>

        <SectionCard
          title="Conversion Rate"
          subtitle="Checkout and funnel performance with intelligent callouts."
        >
          <MetricChart
            data={metrics.conversion}
            index={2}
            hoveredIndex={hoverState.conversion}
            onHover={(value) =>
              setHoverState((current) => ({ ...current, conversion: value }))
            }
          />
        </SectionCard>

        <SectionCard
          title="Error Rate"
          subtitle="Reliability drift, release risk, and anomaly escalation."
        >
          <MetricChart
            data={metrics.errors}
            index={3}
            hoveredIndex={hoverState.errors}
            onHover={(value) =>
              setHoverState((current) => ({ ...current, errors: value }))
            }
          />
        </SectionCard>
      </section>
    </div>
  );
}
