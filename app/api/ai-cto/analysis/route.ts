import { generateObject } from "ai";
import { z } from "zod";
import {
  buildCtoSystemPrompt,
  buildStructuredAnalysisPrompt
} from "@/lib/ai-cto-context";
import { getAICtoMcpContext } from "@/lib/ai-cto-mcp-context";
import { getConfiguredModel, isFoundryConfigured } from "@/lib/ai-provider";

export const maxDuration = 30;

const analysisSchema = z.object({
  problem: z.string(),
  rootCause: z.string(),
  suggestedAction: z.string(),
  priorityLevel: z.enum(["High", "Medium", "Low"])
});

export async function POST(req: Request) {
  try {
    if (!isFoundryConfigured() && !process.env.OPENAI_API_KEY) {
      return Response.json(
        {
          error:
            "No AI provider is configured. Add your Microsoft Foundry OpenAI settings or OPENAI_API_KEY to enable AI CTO analysis."
        },
        { status: 500 }
      );
    }

    const { question } = await req.json();
    const context = await getAICtoMcpContext();

    const { object } = await generateObject({
      model: getConfiguredModel(),
      system: buildCtoSystemPrompt(),
      prompt: buildStructuredAnalysisPrompt(question, context),
      schema: analysisSchema,
      temperature: 0.35
    });

    return Response.json({
      ...object,
      context
    });
  } catch (error) {
    return Response.json(
      {
        error: "Failed to generate AI CTO analysis.",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
