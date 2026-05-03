import { redeployVercelProject } from "@/lib/mcp/client";

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { deploymentId, projectId, projectName } = await req.json();

    if (!deploymentId && !projectId && !projectName) {
      return Response.json(
        {
          ok: false,
          error: "deploymentId, projectId, or projectName is required."
        },
        { status: 400 }
      );
    }

    const response = await redeployVercelProject({
      deploymentId,
      projectId,
      projectName
    });

    if (!response.ok || !response.data) {
      return Response.json(
        {
          ok: false,
          error: response.error?.message || "Failed to trigger Vercel redeploy via the Vercel API."
        },
        { status: 502 }
      );
    }

    return Response.json({
      ok: true,
      deployment: response.data.deployment
    });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unknown error triggering redeploy."
      },
      { status: 500 }
    );
  }
}
