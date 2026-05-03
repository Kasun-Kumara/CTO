import { getVercelDeployments } from "@/lib/mcp/client";

export const maxDuration = 30;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const response = await getVercelDeployments({
    projectId: searchParams.get("projectId") || undefined,
    environment:
      (searchParams.get("environment") as "production" | "preview" | "development" | null) ||
      undefined,
    limit: searchParams.get("limit") ? Number(searchParams.get("limit")) : undefined
  });

  if (!response.ok || !response.data) {
    return Response.json(
      {
        ok: false,
        deployments: [],
        error: response.error?.message || "Failed to fetch deployments from the Vercel API."
      },
      { status: 502 }
    );
  }

  return Response.json({
    ok: true,
    deployments: response.data.deployments
  });
}
