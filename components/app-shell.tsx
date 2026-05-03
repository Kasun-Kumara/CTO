"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import {
  useAutonomousMode,
  type ActivityCategory,
  type ActivityFilter
} from "./autonomous-mode-provider";

const sidebarItems = [
  { label: "Dashboard", href: "/" },
  { label: "AI CTO", href: "/ai-cto" },
  { label: "Insights", href: "/insights" },
  { label: "GitHub", href: "/github" },
  { label: "Deployments", href: "/deployments" },
  { label: "Metrics", href: "/metrics" },
  { label: "Alerts", href: "/alerts" },
  { label: "Settings", href: "#" }
];

const timelineFilters: ActivityFilter[] = ["All", "AI", "Deployments", "Errors"];

export function SectionCard({
  title,
  subtitle,
  children,
  action
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="glass rounded-3xl p-6">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function AppShell({
  children,
  eyebrow,
  title,
  searchPlaceholder
}: {
  children: React.ReactNode;
  eyebrow: string;
  title: string;
  searchPlaceholder: string;
}) {
  const pathname = usePathname();
  const [activeTimelineFilter, setActiveTimelineFilter] = useState<ActivityFilter>("All");
  const { autonomousTimeline, enabled, lastUpdatedLabel } = useAutonomousMode();
  const filteredTimeline = useMemo(() => {
    if (activeTimelineFilter === "All") {
      return autonomousTimeline;
    }

    return autonomousTimeline.filter((item) => item.category === activeTimelineFilter);
  }, [activeTimelineFilter, autonomousTimeline]);

  return (
    <main className="min-h-screen bg-transparent text-white">
      <div className="grid min-h-screen lg:grid-cols-[280px_1fr]">
        <aside className="border-b border-white/10 bg-black/30 px-5 py-6 backdrop-blur-xl lg:border-b-0 lg:border-r">
          <div className="glass relative overflow-hidden rounded-3xl p-5">
            <div className="absolute inset-0 bg-gradient-to-br from-sky-400/10 via-transparent to-violet-400/10" />
            <div className="relative">
              <div className="mb-8 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-violet-500 text-lg font-bold text-slate-950">
                  AI
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.28em] text-sky-200/80">
                    Control Plane
                  </p>
                  <h1 className="text-lg font-semibold">CTO OS</h1>
                </div>
              </div>

              <nav className="space-y-2">
                {sidebarItems.map((item) => {
                  const isActive = pathname === item.href;

                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm transition ${
                        isActive
                          ? "bg-white/10 text-white shadow-soft"
                          : "text-slate-400 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="text-xs text-slate-500">
                        {isActive ? "Live" : ">"}
                      </span>
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-8 rounded-3xl border border-sky-300/10 bg-sky-300/5 p-4">
                <p className="text-xs uppercase tracking-[0.28em] text-sky-200/70">
                  AI Recommendation
                </p>
                <p className="mt-3 text-sm leading-6 text-slate-200">
                  Focus on compounding wins: reduce friction, stabilize critical paths, and ship the most leveraged next move.
                </p>
              </div>

              <div
                className={`mt-4 rounded-3xl border p-4 transition ${
                  enabled
                    ? "border-emerald-300/20 bg-emerald-300/10 live-pulse"
                    : "border-white/10 bg-white/[0.03]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      enabled ? "bg-emerald-300 animate-pulse" : "bg-slate-500"
                    }`}
                  />
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-300">
                    {enabled ? "Autonomous Mode Active" : "Autonomous Mode Standby"}
                  </p>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-200">
                  {enabled
                    ? "AI CTO is actively managing your startup."
                    : "Enable autonomous mode to let the AI CTO continuously monitor and react."}
                </p>
              </div>
            </div>
          </div>
        </aside>

        <div className="grid-fade bg-grid-fade px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
          <header className="glass mb-6 flex flex-col gap-4 rounded-3xl px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.32em] text-slate-500">{eyebrow}</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-gradient">
                {title}
              </h2>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div
                className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm transition ${
                  enabled
                    ? "border-emerald-300/20 bg-emerald-300/10 text-emerald-100 live-pulse"
                    : "border-white/10 bg-white/5 text-slate-400"
                }`}
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    enabled ? "bg-emerald-300 animate-pulse" : "bg-slate-500"
                  }`}
                />
                <span>
                  {enabled ? "AI CTO is actively managing your startup" : "Manual AI oversight"}
                </span>
              </div>
              <div className="flex min-w-[240px] items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-400">
                <span>{searchPlaceholder}</span>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
                <div className="text-right">
                  <p className="text-sm font-medium text-white">Ava Chen</p>
                  <p className="text-xs text-slate-400">AI Chief of Staff</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-white to-slate-400 text-sm font-semibold text-slate-950">
                  AC
                </div>
              </div>
            </div>
          </header>

          {children}

          <section className="mt-6">
            <SectionCard
              title="Global Activity Timeline"
              subtitle={`Shared live system feed across deployments, GitHub activity, AI decisions, and alerting. ${lastUpdatedLabel}.`}
              action={
                <div className="flex flex-wrap gap-2">
                  {timelineFilters.map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setActiveTimelineFilter(filter)}
                      className={`rounded-full border px-3 py-1.5 text-xs uppercase tracking-[0.18em] transition ${
                        activeTimelineFilter === filter
                          ? "border-sky-300/30 bg-sky-300/10 text-sky-100"
                          : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              }
            >
              <div className="space-y-4">
                {filteredTimeline.map((item, index) => (
                  <div
                    key={item.id}
                    className={`flex gap-4 rounded-3xl px-2 py-1 transition ${
                      item.autonomous ? "auto-scan" : ""
                    }`}
                  >
                    <div className="flex flex-col items-center">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-2xl border text-[11px] font-semibold tracking-[0.16em] ${
                          item.category === "AI"
                            ? "border-sky-300/20 bg-sky-300/10 text-sky-100"
                            : item.category === "Deployments"
                              ? "border-emerald-300/20 bg-emerald-300/10 text-emerald-100"
                              : "border-rose-300/20 bg-rose-300/10 text-rose-100"
                        }`}
                      >
                        {item.icon}
                      </div>
                      {index < filteredTimeline.length - 1 ? (
                        <div className="mt-2 h-full w-px bg-white/10" />
                      ) : null}
                    </div>
                    <div className="pb-4">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xs uppercase tracking-[0.22em] text-slate-500">
                          {item.timestamp}
                        </span>
                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-slate-300">
                          {item.category}
                        </span>
                      </div>
                      <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-200">
                        {item.description}
                      </p>
                      {item.autonomous ? (
                        <p className="mt-2 text-[11px] uppercase tracking-[0.22em] text-emerald-200/80">
                          Autonomous update
                        </p>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          </section>
        </div>
      </div>
    </main>
  );
}
