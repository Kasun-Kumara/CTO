import { createGitHubIssue, hasGitHubMcpConfig } from "@/lib/mcp/client";

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { owner, repo, title, body } = await req.json();

    if (!owner || !repo || !title || !body) {
      return Response.json(
        {
          ok: false,
          error: "owner, repo, title, and body are required."
        },
        { status: 400 }
      );
    }

    if (!hasGitHubMcpConfig()) {
      return Response.json({
        ok: true,
        mocked: true,
        issue: {
          id: `mock-${Date.now()}`,
          number: 999,
          title,
          state: "open",
          url: undefined
        }
      });
    }

    const response = await createGitHubIssue({
      owner,
      repo,
      title,
      body
    });

    if (!response.ok || !response.data) {
      return Response.json(
        {
          ok: false,
          error: response.error?.message || "Failed to create GitHub issue via MCP."
        },
        { status: 502 }
      );
    }

    return Response.json({
      ok: true,
      issue: response.data.issue
    });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unknown error creating GitHub issue."
      },
      { status: 500 }
    );
  }
}
