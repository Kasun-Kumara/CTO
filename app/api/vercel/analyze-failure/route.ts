import { generateObject } from "ai";
import { z } from "zod";
import { getConfiguredModel, isFoundryConfigured } from "@/lib/ai-provider";

export const maxDuration = 30;

const failureAnalysisSchema = z.object({
  errorSummary: z.string(),
  rootCauseExplanation: z.string(),
  suggestedFix: z.string(),
  confidenceScore: z.number().min(0).max(100)
});

export async function POST(req: Request) {
  try {
    if (!isFoundryConfigured() && !process.env.OPENAI_API_KEY) {
      return Response.json(
        {
          error:
            "No AI provider is configured. Add your Microsoft Foundry OpenAI settings or OPENAI_API_KEY to analyze deployment failures."
        },
        { status: 500 }
      );
    }

    const { deployment, logs } = await req.json();

    const { object } = await generateObject({
      model: getConfiguredModel(),
      temperature: 0.3,
      schema: failureAnalysisSchema,
      prompt: `You are a senior platform CTO diagnosing a failed Vercel deployment.

Analyze the deployment metadata and logs, then produce:
- an error summary
- a root cause explanation
- a suggested fix
- a confidence score from 0 to 100

Be concrete, technical, and concise. Prefer the most likely root cause rather than listing generic possibilities.

Deployment:
${JSON.stringify(deployment, null, 2)}

Logs:
${JSON.stringify(logs, null, 2)}`
    });

    return Response.json(object);
  } catch (error) {
    return Response.json(
      {
        error: "Failed to analyze deployment failure.",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
