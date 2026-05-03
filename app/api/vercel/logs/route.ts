import { getVercelLogs } from "@/lib/mcp/client";

export const maxDuration = 30;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const deploymentId = searchParams.get("deploymentId");

  if (!deploymentId) {
    return Response.json(
      {
        ok: false,
        logs: [],
        error: "deploymentId is required."
      },
      { status: 400 }
    );
  }

  const response = await getVercelLogs({
    deploymentId,
    limit: searchParams.get("limit") ? Number(searchParams.get("limit")) : 40,
    level: (searchParams.get("level") as "info" | "warn" | "error" | null) || undefined
  });

  if (!response.ok || !response.data) {
    return Response.json(
      {
        ok: false,
        logs: [],
        error: response.error?.message || "Failed to fetch deployment logs from the Vercel API."
      },
      { status: 502 }
    );
  }

  return Response.json({
    ok: true,
    deploymentId: response.data.deploymentId || deploymentId,
    logs: response.data.logs
  });
}
