import { AppShell, SectionCard } from "@/components/app-shell";

const kpis = [
  {
    label: "Active Users",
    value: "46.8K",
    delta: "+18.4% WoW",
    tone: "text-emerald-300",
    spark: [26, 31, 39, 47, 59, 73, 84]
  },
  {
    label: "Revenue",
    value: "$82.4K",
    delta: "-6.7% this week",
    tone: "text-rose-300",
    spark: [61, 64, 67, 63, 58, 51, 54]
  },
  {
    label: "Error Rate",
    value: "0.42%",
    delta: "+14 bps",
    tone: "text-amber-300",
    spark: [18, 22, 19, 27, 38, 51, 44]
  },
  {
    label: "Deployments",
    value: "14",
    delta: "2 failed today",
    tone: "text-violet-300",
    spark: [19, 37, 32, 49, 57, 43, 68]
  }
];

const insightCards = [
  {
    title: "Checkout Bug Detected",
    body: "AI correlated a broken pricing-to-checkout handoff with a 12% conversion drop in self-serve upgrades after the latest deploy.",
    badge: "Priority"
  },
  {
    title: "Retention Pressure Rising",
    body: "Slow API response is extending time-to-value for new workspaces and appears to be dragging week-one retention among trial users.",
    badge: "Efficiency"
  },
  {
    title: "Campaign Traffic Overperforming",
    body: "Traffic from the founder-led webinar and referral launch outperformed forecast by 28%, but monetization is lagging behind acquisition.",
    badge: "Signal"
  }
];

const trafficBars = [26, 31, 39, 47, 55, 73, 92, 85, 77, 69, 63, 58];
const revenueBars = [66, 68, 71, 69, 63, 58, 49, 52, 54, 57, 61, 64];

function Sparkline({ values }: { values: number[] }) {
  const points = values
    .map((value, index) => `${index * 18},${100 - value}`)
    .join(" ");

  return (
    <svg viewBox="0 0 108 100" className="h-10 w-20 overflow-visible">
      <polyline
        fill="none"
        stroke="url(#spark)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
        className="chart-glow"
      />
      <defs>
        <linearGradient id="spark" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#c4b5fd" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function Page() {
  return (
    <AppShell
      eyebrow="Executive Dashboard"
      title="AI CTO Dashboard"
      searchPlaceholder="Search systems, events, insights"
    >
          <section className="mb-6 grid gap-4 xl:grid-cols-[1.4fr_0.9fr]">
            <div className="glass relative overflow-hidden rounded-[28px] p-6">
              <div className="absolute inset-0 bg-gradient-to-br from-sky-400/10 via-transparent to-violet-500/10" />
              <div className="relative">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
                      Autonomous Leadership Layer
                    </p>
                    <h3 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">
                      Your AI co-pilot for navigating breakout demand, fragile releases, and early-stage revenue pressure.
                    </h3>
                  </div>
                  <div className="rounded-2xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
                    Traffic is surging, but checkout and API reliability need intervention. 3 high-confidence actions ready.
                  </div>
                </div>

                <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  {kpis.map((kpi) => (
                    <div
                      key={kpi.label}
                      className="rounded-3xl border border-white/10 bg-black/20 p-4 shadow-soft"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm text-slate-400">{kpi.label}</p>
                          <p className="mt-3 text-3xl font-semibold text-white">{kpi.value}</p>
                          <p className={`mt-2 text-sm ${kpi.tone}`}>{kpi.delta}</p>
                        </div>
                        <Sparkline values={kpi.spark} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <SectionCard
              title="AI Insights"
              subtitle="Auto-generated startup signals spanning acquisition spikes, monetization friction, and product reliability."
              action={
                <button className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10">
                  Generate Brief
                </button>
              }
            >
              <div className="space-y-4">
                {insightCards.map((insight) => (
                  <div
                    key={insight.title}
                    className="rounded-3xl border border-white/10 bg-white/5 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <h3 className="font-medium text-white">{insight.title}</h3>
                      <span className="rounded-full border border-sky-300/15 bg-sky-300/10 px-3 py-1 text-xs uppercase tracking-[0.22em] text-sky-200">
                        {insight.badge}
                      </span>
                    </div>
                    <p className="text-sm leading-6 text-slate-300">{insight.body}</p>
                  </div>
                ))}
              </div>
            </SectionCard>
          </section>

          <section className="mb-6 grid gap-4 xl:grid-cols-2">
            <SectionCard
              title="Traffic Intelligence"
              subtitle="12-hour view of campaign traffic, founder-led demand, and signup momentum."
              action={
                <button className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10">
                  View Live
                </button>
              }
            >
              <div className="flex items-end gap-3">
                {trafficBars.map((height, index) => (
                  <div key={index} className="flex flex-1 flex-col items-center gap-3">
                    <div className="flex h-48 w-full items-end rounded-2xl bg-white/[0.03] p-1">
                      <div
                        className="w-full rounded-xl bg-gradient-to-t from-sky-500 via-cyan-300 to-white chart-glow"
                        style={{ height: `${height}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-500">
                      {`${(index + 8) % 12 || 12}${index < 4 ? "a" : "p"}`}
                    </span>
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard
              title="Revenue Trajectory"
              subtitle="Revenue trend shaped by pricing experiments, checkout stability, and expansion timing."
              action={
                <button className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10">
                  Export
                </button>
              }
            >
              <div className="relative h-[270px] rounded-[28px] border border-white/10 bg-gradient-to-b from-white/[0.05] to-transparent p-4">
                <div className="absolute inset-x-4 top-6 h-px bg-white/10" />
                <div className="absolute inset-x-4 top-1/2 h-px bg-white/10" />
                <div className="absolute inset-x-4 bottom-8 h-px bg-white/10" />
                <svg viewBox="0 0 600 240" className="h-full w-full">
                  <defs>
                    <linearGradient id="lineRevenue" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="#a78bfa" />
                    </linearGradient>
                    <linearGradient id="fillRevenue" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="rgba(56,189,248,0.35)" />
                      <stop offset="100%" stopColor="rgba(56,189,248,0.02)" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M20 210 C70 196, 92 188, 120 180 S180 148, 220 152 S290 112, 320 118 S392 78, 420 82 S492 42, 580 26"
                    fill="none"
                    stroke="url(#lineRevenue)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    className="chart-glow"
                  />
                  <path
                    d="M20 210 C70 196, 92 188, 120 180 S180 148, 220 152 S290 112, 320 118 S392 78, 420 82 S492 42, 580 26 L580 220 L20 220 Z"
                    fill="url(#fillRevenue)"
                  />
                  {revenueBars.map((value, index) => (
                    <circle
                      key={index}
                      cx={40 + index * 46}
                      cy={220 - value * 2}
                      r="4.5"
                      fill="#dbeafe"
                    />
                  ))}
                </svg>
              </div>
            </SectionCard>
          </section>

          <section className="grid gap-4 2xl:grid-cols-[1.15fr_0.85fr]">
            <SectionCard
              title="Command Center"
              subtitle="A compact strategic layer for the hackathon demo."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl border border-white/10 bg-black/20 p-5">
                  <p className="text-sm text-slate-400">Deployment Confidence</p>
                  <p className="mt-3 text-4xl font-semibold text-white">74%</p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">
                    Preview failures and checkout regressions lowered release confidence despite healthy test coverage.
                  </p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-black/20 p-5">
                  <p className="text-sm text-slate-400">Open Alerts</p>
                  <p className="mt-3 text-4xl font-semibold text-white">05</p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">
                    Two are critical: the checkout conversion regression and the retry queue error burst.
                  </p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5 sm:col-span-2">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-slate-400">AI CTO Next Best Action</p>
                      <h3 className="mt-2 text-xl font-semibold text-white">
                        Roll back the checkout experiment, patch the missing preview secret, and protect API latency before spending more on acquisition.
                      </h3>
                    </div>
                    <button className="rounded-2xl bg-white px-5 py-3 text-sm font-medium text-slate-950 transition hover:scale-[1.02]">
                      Execute
                    </button>
                  </div>
                </div>
              </div>
            </SectionCard>
          </section>
    </AppShell>
  );
}
