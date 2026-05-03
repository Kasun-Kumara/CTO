import { generateObject } from "ai";
import { z } from "zod";
import { getConfiguredModel, isFoundryConfigured } from "@/lib/ai-provider";

export const maxDuration = 30;

const repoAnalysisSchema = z.object({
  codeHealthSummary: z.string(),
  technicalDebtWarnings: z.array(z.string()).min(2).max(4),
  suggestedImprovements: z.array(z.string()).min(2).max(4)
});

export async function POST(req: Request) {
  try {
    if (!isFoundryConfigured() && !process.env.OPENAI_API_KEY) {
      return Response.json(
        {
          error:
            "No AI provider is configured. Add your Microsoft Foundry OpenAI settings or OPENAI_API_KEY to analyze repository context."
        },
        { status: 500 }
      );
    }

    const { repository } = await req.json();

    const { object } = await generateObject({
      model: getConfiguredModel(),
      temperature: 0.4,
      schema: repoAnalysisSchema,
      prompt: `You are a senior startup CTO reviewing repository operating context.

Analyze this repository data and respond with:
- a concise code health summary
- technical debt warnings
- suggested improvements

Be direct, practical, and specific to the repo health, issue load, pull request flow, and recent commit signal.

Repository data:
${JSON.stringify(repository, null, 2)}`
    });

    return Response.json(object);
  } catch (error) {
    return Response.json(
      {
        error: "Failed to analyze repository context.",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
