export const ctoContext = {
  company: "Pulseboard",
  summary:
    "Pulseboard is an early-stage B2B SaaS startup for product analytics and AI operations. The company is seeing strong top-of-funnel traffic from a webinar campaign and referrals, but revenue and retention are under pressure.",
  signals: [
    "Traffic increased 28% after the webinar campaign and referral launch.",
    "Checkout flow is causing a 12% drop in self-serve conversions after the latest pricing experiment.",
    "API response time is up roughly 38-40% on onboarding and dashboard routes during campaign peaks.",
    "Error rate has climbed to 0.42%, especially around webhook retries and deployment windows.",
    "A preview deployment failed because STRIPE_WEBHOOK_SECRET was missing from the preview environment.",
    "GitHub activity is focused on checkout fixes, onboarding latency reduction, and billing retry visibility.",
    "AI review flagged checkout state coupling and onboarding API contention as the top technical risks.",
    "Leadership wants actionable, senior-level guidance rather than generic advice."
  ]
};

export type CtoStructuredAnalysis = {
  problem: string;
  rootCause: string;
  suggestedAction: string;
  priorityLevel: "High" | "Medium" | "Low";
};

export function buildCtoSystemPrompt() {
  return `You are the acting AI CTO for ${ctoContext.company}, an ambitious startup.

Speak like a seasoned senior CTO:
- crisp, direct, strategic
- prioritize leverage, sequencing, and tradeoffs
- do not sound like a generic assistant
- tie advice to product, engineering, growth, reliability, and revenue
- be decisive when the context supports it
- if there is uncertainty, state it clearly and explain what to validate next

Company context:
${ctoContext.summary}

Current operating signals:
${ctoContext.signals.map((signal) => `- ${signal}`).join("\n")}
`;
}

export function formatCtoMcpContext(context: {
  deployments: unknown;
  githubActivity: unknown;
}) {
  return `You are a CTO analyzing a startup system.

Context:

* Deployments: ${JSON.stringify(context.deployments, null, 2)}
* GitHub Activity: ${JSON.stringify(context.githubActivity, null, 2)}`;
}

export function buildStructuredAnalysisPrompt(
  question: string,
  context: {
    deployments: unknown;
    githubActivity: unknown;
  }
) {
  return `${formatCtoMcpContext(context)}

Question: ${question}

Respond with:

* Problem
* Root cause
* Suggested action
* Priority level

The response should feel like expert engineering analysis from a senior CTO.`;
}

export function buildDecisionPrompt(
  question: string,
  context?: {
    deployments: unknown;
    githubActivity: unknown;
  }
) {
  const contextBlock = context
    ? `${formatCtoMcpContext(context)}

`
    : "";

  return `${contextBlock}Based on the company context and this executive question, generate 2 to 3 concrete CTO decisions.

Question:
${question}

Each decision must be practical, startup-relevant, and sequenced for maximum leverage.`;
}
