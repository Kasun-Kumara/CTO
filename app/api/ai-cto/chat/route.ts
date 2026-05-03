import { convertToModelMessages, streamText } from "ai";
import { buildCtoSystemPrompt, formatCtoMcpContext } from "@/lib/ai-cto-context";
import { getAICtoMcpContext } from "@/lib/ai-cto-mcp-context";
import { getConfiguredModel, isFoundryConfigured } from "@/lib/ai-provider";

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    if (!isFoundryConfigured() && !process.env.OPENAI_API_KEY) {
      return Response.json(
        {
          error:
            "No AI provider is configured. Add your Microsoft Foundry OpenAI settings or OPENAI_API_KEY to enable AI CTO streaming."
        },
        { status: 500 }
      );
    }

    const { messages } = await req.json();
    const context = await getAICtoMcpContext();

    const result = streamText({
      model: getConfiguredModel(),
      system: `${buildCtoSystemPrompt()}

Use the latest live MCP data below as your operating context for this response.

${formatCtoMcpContext(context)}

Answer like an expert CTO doing real engineering analysis. Reference the most relevant deployment and GitHub signals before recommending action.`,
      messages: await convertToModelMessages(messages),
      temperature: 0.5
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    return Response.json(
      {
        error: "Failed to stream AI CTO response.",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
