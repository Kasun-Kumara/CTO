import { generateObject } from "ai";
import { z } from "zod";
import { buildCtoSystemPrompt, buildDecisionPrompt } from "@/lib/ai-cto-context";
import { getAICtoMcpContext } from "@/lib/ai-cto-mcp-context";
import { getConfiguredModel, isFoundryConfigured } from "@/lib/ai-provider";

export const maxDuration = 30;

const decisionSchema = z.object({
  decisions: z
    .array(
      z.object({
        title: z.string(),
        explanation: z.string(),
        priority: z.enum(["High", "Medium", "Low"]),
        action: z.string()
      })
    )
    .min(2)
    .max(3)
});

function attachExecution(
  decision: {
    title: string;
    explanation: string;
    priority: "High" | "Medium" | "Low";
    action: string;
  },
  context: Awaited<ReturnType<typeof getAICtoMcpContext>>
) {
  const text = `${decision.title} ${decision.action}`.toLowerCase();
  const primaryRepo = context.githubActivity.repositories[0];
  const failedDeployment = context.deployments.find((deployment) => deployment.status === "failed");
  const primaryDeployment = failedDeployment || context.deployments[0];

  if (
    text.includes("deploy") ||
    text.includes("rollback") ||
    text.includes("rebuild") ||
    text.includes("environment variable") ||
    text.includes("preview")
  ) {
    return {
      ...decision,
      execution: {
        kind: "vercel-redeploy" as const,
        label: "Execute",
        payload: {
          deploymentId: primaryDeployment?.id || "",
          projectName: primaryDeployment?.project || ""
        }
      }
    };
  }

  if (
    text.includes("investigate") ||
    text.includes("track") ||
    text.includes("instrument") ||
    text.includes("refactor") ||
    text.includes("fix")
  ) {
    return {
      ...decision,
      execution: {
        kind: "github-issue" as const,
        label: "Execute",
        payload: {
          owner: primaryRepo?.owner || "pulseboard",
          repo: primaryRepo?.name || "pulseboard-app"
        }
      }
    };
  }

  return {
    ...decision,
    execution: {
      kind: "send-alert" as const,
      label: "Execute",
      payload: {
        channel: "incident-command"
      }
    }
  };
}

export async function POST(req: Request) {
  try {
    if (!isFoundryConfigured() && !process.env.OPENAI_API_KEY) {
      return Response.json(
        {
          error:
            "No AI provider is configured. Add your Microsoft Foundry OpenAI settings or OPENAI_API_KEY to enable structured AI CTO decisions."
        },
        { status: 500 }
      );
    }

    const { question } = await req.json();
    const context = await getAICtoMcpContext();

    const { object } = await generateObject({
      model: getConfiguredModel(),
      system: buildCtoSystemPrompt(),
      prompt: buildDecisionPrompt(question, context),
      schema: decisionSchema,
      temperature: 0.4
    });

    return Response.json({
      decisions: object.decisions.map((decision) => attachExecution(decision, context))
    });
  } catch (error) {
    return Response.json(
      {
        error: "Failed to generate structured AI CTO decisions.",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
