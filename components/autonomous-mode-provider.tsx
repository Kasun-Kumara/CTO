"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";

export type Priority = "High" | "Medium" | "Low";
export type ActivityCategory = "AI" | "Deployments" | "Errors";
export type ActivityFilter = "All" | "AI" | "Deployments" | "Errors";
export type AlertType =
  | "Critical errors"
  | "Performance issues"
  | "Security warnings"
  | "Revenue drops";
export type Severity = "Critical" | "Warning" | "Info";

export type Decision = {
  id: string;
  title: string;
  explanation: string;
  priority: Priority;
  action: string;
  execution?: {
    kind: "github-issue" | "vercel-redeploy" | "send-alert";
    label: string;
    payload?: Record<string, string>;
  };
};

export type TimelineItem = {
  id: string;
  icon: string;
  category: ActivityCategory;
  description: string;
  timestamp: string;
  autonomous?: boolean;
};

export type AlertItem = {
  id: string;
  type: AlertType;
  title: string;
  severity: Severity;
  timestamp: string;
  aiExplanation: string;
  suggestedAction: string;
  autonomous?: boolean;
};

type InsightItem = {
  id: string;
  title: string;
  description: string;
  impact: string;
  suggestedFix: string;
  timestamp: string;
};

type AutonomousModeContextValue = {
  enabled: boolean;
  setEnabled: (value: boolean) => void;
  autonomousDecisions: Decision[];
  autonomousAlerts: AlertItem[];
  autonomousTimeline: TimelineItem[];
  autonomousInsights: InsightItem[];
  lastUpdatedLabel: string;
  removeAutonomousAlert: (id: string) => void;
};

const seedTimeline: TimelineItem[] = [
  {
    id: "seed-timeline-1",
    icon: "AI",
    category: "AI",
    description:
      "AI CTO recommended rolling back the checkout experiment after detecting a 12% conversion drop in startup upgrades.",
    timestamp: "2 min ago"
  },
  {
    id: "seed-timeline-2",
    icon: "DEP",
    category: "Deployments",
    description:
      "Production deployment `dep_4ad2` completed for `pulseboard-app`, but post-deploy telemetry still shows elevated API response time.",
    timestamp: "7 min ago"
  },
  {
    id: "seed-timeline-3",
    icon: "ERR",
    category: "Errors",
    description:
      "Webhook retry failure rate crossed the recovery threshold and started delaying revenue attribution updates.",
    timestamp: "11 min ago"
  },
  {
    id: "seed-timeline-4",
    icon: "AI",
    category: "AI",
    description:
      "AI Insights linked the traffic surge to the webinar campaign while warning that slow API response is hurting early retention.",
    timestamp: "19 min ago"
  },
  {
    id: "seed-timeline-5",
    icon: "DEP",
    category: "Deployments",
    description:
      "Preview build failed for `pulseboard-growth` because `STRIPE_WEBHOOK_SECRET` was missing from the new checkout-enabled funnel environment.",
    timestamp: "26 min ago"
  },
  {
    id: "seed-timeline-6",
    icon: "ERR",
    category: "Errors",
    description: "API latency spiked by 40% in the primary region during batch workload overlap.",
    timestamp: "34 min ago"
  },
  {
    id: "seed-timeline-7",
    icon: "AI",
    category: "AI",
    description:
      "AI code review flagged checkout state coupling and onboarding API contention as the main technical risks behind this week’s revenue softness.",
    timestamp: "43 min ago"
  }
];

const autonomousDecisionTemplates: Omit<Decision, "id">[] = [
  {
    title: "Throttle campaign spend until checkout stabilizes",
    explanation:
      "Acquisition is outperforming plan, but conversion loss is compounding faster than the new traffic can monetize cleanly.",
    priority: "High",
    action:
      "Reduce paid spend by 15%, ship checkout instrumentation, and re-open budget once startup upgrade completion recovers."
  },
  {
    title: "Split onboarding API traffic from AI batch workloads",
    explanation:
      "The startup funnel is winning attention, but first-session retention is being dragged down by slower synchronous requests.",
    priority: "High",
    action:
      "Move enrichment jobs off the hot path, reserve capacity for onboarding APIs, and re-measure first-project completion time."
  },
  {
    title: "Turn billing telemetry into a release gate",
    explanation:
      "Revenue reporting trust is vulnerable whenever webhook retries accumulate after a deploy or configuration change.",
    priority: "Medium",
    action:
      "Block promotion if billing queue health or webhook acknowledgements fall below the release threshold."
  }
];

const autonomousAlertTemplates: Omit<AlertItem, "id">[] = [
  {
    type: "Revenue drops",
    title: "Startup self-serve conversion dipped another 3.2%",
    severity: "Critical",
    timestamp: "just now",
    aiExplanation:
      "Checkout retries and payment-session abandonment increased after the latest funnel update, extending the monetization regression.",
    suggestedAction:
      "Route traffic to the stable checkout variant, compare payment intent failures by release, and page the owning team."
  },
  {
    type: "Performance issues",
    title: "Onboarding API saturation nearing SLO threshold",
    severity: "Warning",
    timestamp: "just now",
    aiExplanation:
      "The AI enrichment queue is overlapping with new-user traffic and consuming headroom needed for first-session completion.",
    suggestedAction:
      "Defer enrichment jobs, add burst capacity to the onboarding service, and monitor p95 latency for the next 15 minutes."
  },
  {
    type: "Critical errors",
    title: "Billing webhook backlog resumed after deploy verification",
    severity: "Warning",
    timestamp: "just now",
    aiExplanation:
      "Retries are recovering more slowly than expected, which risks delayed upgrade attribution and dashboard drift.",
    suggestedAction:
      "Drain the backlog in priority order, replay failed billing events, and validate downstream CRM sync health."
  }
];

const autonomousTimelineTemplates: Omit<TimelineItem, "id">[] = [
  {
    icon: "AI",
    category: "AI",
    description:
      "AI CTO detected a widening checkout drop and recommended temporarily prioritizing reliability over acquisition expansion.",
    timestamp: "just now"
  },
  {
    icon: "DEP",
    category: "Deployments",
    description:
      "Autonomous analysis compared the current checkout release against the previous deploy and flagged elevated payment-session exits.",
    timestamp: "just now"
  },
  {
    icon: "ERR",
    category: "Errors",
    description:
      "AI anomaly watch marked onboarding latency as the most likely cause of same-session retention softness in the webinar cohort.",
    timestamp: "just now"
  }
];

const autonomousInsightTemplates: Omit<InsightItem, "id">[] = [
  {
    title: "Checkout bug still suppressing paid conversion",
    description:
      "The startup plan is drawing healthy traffic, but a payment step regression continues to shave roughly 12% from completed upgrades.",
    impact: "Revenue",
    suggestedFix:
      "Restore the stable checkout branch, validate error-free payment intents, and re-open experiments only after recovery.",
    timestamp: "just now"
  },
  {
    title: "Slow API response is weakening new-user retention",
    description:
      "Users from the latest acquisition spike are reaching activation later because onboarding requests are waiting behind AI workloads.",
    impact: "Performance",
    suggestedFix:
      "Separate batch work from the interactive path and alert on first-value latency instead of aggregate API averages.",
    timestamp: "just now"
  },
  {
    title: "Campaign traffic spike is outrunning infrastructure tuning",
    description:
      "Traffic is growing faster than the current service tier was prepared for, amplifying regressions that would otherwise stay minor.",
    impact: "UX",
    suggestedFix:
      "Scale onboarding capacity before the next campaign wave and add protective throttles to expensive request paths.",
    timestamp: "just now"
  }
];

const AutonomousModeContext = createContext<AutonomousModeContextValue | null>(null);

function rotateFromIndex<T>(items: T[], index: number, count: number) {
  return Array.from({ length: count }, (_, offset) => items[(index + offset) % items.length]);
}

export function AutonomousModeProvider({
  children
}: {
  children: React.ReactNode;
}) {
  const [enabled, setEnabled] = useState(false);
  const [autonomousDecisions, setAutonomousDecisions] = useState<Decision[]>([]);
  const [autonomousAlerts, setAutonomousAlerts] = useState<AlertItem[]>([]);
  const [autonomousTimeline, setAutonomousTimeline] = useState<TimelineItem[]>(seedTimeline);
  const [autonomousInsights, setAutonomousInsights] = useState<InsightItem[]>([]);
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState("Manual mode");
  const cycleRef = useRef(0);

  useEffect(() => {
    if (!enabled) {
      setLastUpdatedLabel("Manual mode");
      return;
    }

    const runCycle = () => {
      const cycle = cycleRef.current;
      const decision = autonomousDecisionTemplates[cycle % autonomousDecisionTemplates.length];
      const alert = autonomousAlertTemplates[cycle % autonomousAlertTemplates.length];
      const timeline = autonomousTimelineTemplates[cycle % autonomousTimelineTemplates.length];

      setAutonomousDecisions((current) => [
        {
          ...decision,
          id: `auto-decision-${cycle}`
        },
        ...current
      ].slice(0, 6));

      setAutonomousAlerts((current) => [
        {
          ...alert,
          id: `auto-alert-${cycle}`,
          autonomous: true
        },
        ...current
      ].slice(0, 6));

      setAutonomousTimeline((current) => [
        {
          ...timeline,
          id: `auto-timeline-${cycle}`,
          autonomous: true
        },
        ...current
      ].slice(0, 10));

      setAutonomousInsights(
        rotateFromIndex(autonomousInsightTemplates, cycle, 2).map((item, index) => ({
          ...item,
          id: `auto-insight-${cycle}-${index}`
        }))
      );

      setLastUpdatedLabel("Updated moments ago");
      cycleRef.current = cycle + 1;
    };

    runCycle();
    const interval = window.setInterval(runCycle, 5000);
    return () => window.clearInterval(interval);
  }, [enabled]);

  const value = useMemo(
    () => ({
      enabled,
      setEnabled,
      autonomousDecisions,
      autonomousAlerts,
      autonomousTimeline,
      autonomousInsights,
      lastUpdatedLabel,
      removeAutonomousAlert: (id: string) => {
        setAutonomousAlerts((current) => current.filter((alert) => alert.id !== id));
      }
    }),
    [
      enabled,
      autonomousDecisions,
      autonomousAlerts,
      autonomousTimeline,
      autonomousInsights,
      lastUpdatedLabel
    ]
  );

  return (
    <AutonomousModeContext.Provider value={value}>
      {children}
    </AutonomousModeContext.Provider>
  );
}

export function useAutonomousMode() {
  const context = useContext(AutonomousModeContext);

  if (!context) {
    throw new Error("useAutonomousMode must be used within AutonomousModeProvider.");
  }

  return context;
}
