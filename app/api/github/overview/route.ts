import {
  getGitHubData,
  getRepoIssues,
  hasGitHubMcpConfig,
  type GitHubIssue,
  type GitHubPullRequest
} from "@/lib/mcp/client";

export const maxDuration = 30;

type RepoOverview = {
  id: string;
  name: string;
  owner: string;
  branch: string;
  stars: number;
  openIssues: number;
  pullRequests: number;
  lastCommitAt: string;
  description: string;
  visibility: string;
  recentCommit: {
    title: string;
    timestamp: string;
  };
  issues: GitHubIssue[];
  pullRequestItems: GitHubPullRequest[];
};

export async function GET() {
  if (!hasGitHubMcpConfig()) {
    return Response.json({
      ok: true,
      skipped: true,
      repositories: [
        {
          id: "repo_1",
          name: "pulseboard-app",
          owner: "pulseboard",
          branch: "main",
          stars: 184,
          openIssues: 9,
          pullRequests: 4,
          lastCommitAt: "2026-05-03T09:10:00.000Z",
          description:
            "Main customer product for analytics, checkout, onboarding, and workspace collaboration.",
          visibility: "Private",
          recentCommit: {
            title: "fix(checkout): restore session handoff after pricing selection",
            timestamp: "2026-05-03T09:10:00.000Z"
          },
          issues: [
            {
              id: "issue_482",
              number: 482,
              title: "Checkout bug causing 12% drop in conversions",
              state: "open",
              author: "Revenue Systems",
              labels: ["checkout", "revenue"],
              createdAt: "2026-05-03T08:58:00.000Z"
            }
          ],
          pullRequestItems: [
            {
              id: "pr_918",
              number: 918,
              title: "Patch checkout regression in pricing experiment",
              state: "open",
              author: "ava-chen",
              createdAt: "2026-05-03T08:49:00.000Z"
            }
          ]
        }
      ],
      issues: [
        {
          id: "issue_482",
          number: 482,
          title: "Checkout bug causing 12% drop in conversions",
          state: "open",
          author: "Revenue Systems",
          labels: ["checkout", "revenue"],
          createdAt: "2026-05-03T08:58:00.000Z",
          repository: "pulseboard-app"
        }
      ],
      pullRequests: [
        {
          id: "pr_918",
          number: 918,
          title: "Patch checkout regression in pricing experiment",
          state: "open",
          author: "ava-chen",
          createdAt: "2026-05-03T08:49:00.000Z",
          repository: "pulseboard-app"
        }
      ],
      summary: {
        totalRepos: 1,
        totalOpenIssues: 1,
        totalOpenPullRequests: 1
      }
    });
  }

  const repoResponse = await getGitHubData();

  if (!repoResponse.ok || !repoResponse.data) {
    return Response.json(
      {
        ok: false,
        repositories: [],
        issues: [],
        pullRequests: [],
        summary: {
          totalRepos: 0,
          totalOpenIssues: 0,
          totalOpenPullRequests: 0
        },
        error: repoResponse.error?.message || "Failed to fetch GitHub overview from MCP."
      },
      { status: 502 }
    );
  }

  const repositories = await Promise.all(
    repoResponse.data.repositories.map(async (repo): Promise<RepoOverview> => {
      const issuesResponse = await getRepoIssues({
        owner: repo.owner,
        repo: repo.name,
        state: "open"
      });

      const issues = issuesResponse.ok && issuesResponse.data ? issuesResponse.data.issues : [];
      const pullRequestItems = (repo.recentPullRequests || []).slice(0, 4);

      return {
        id: repo.id,
        name: repo.name,
        owner: repo.owner,
        branch: repo.branch,
        stars: repo.stars,
        openIssues: repo.openIssues,
        pullRequests: repo.pullRequests,
        lastCommitAt: repo.lastCommitAt,
        description:
          repo.description ||
          "Repository metadata loaded from the MCP GitHub server.",
        visibility: repo.visibility || "Private",
        recentCommit: {
          title: repo.recentCommitMessage || "Recent commit details unavailable from MCP.",
          timestamp: repo.lastCommitAt
        },
        issues,
        pullRequestItems
      };
    })
  );

  return Response.json({
    ok: true,
    repositories,
    issues: repositories.flatMap((repo) =>
      repo.issues.map((issue) => ({
        ...issue,
        repository: repo.name
      }))
    ),
    pullRequests: repositories.flatMap((repo) =>
      repo.pullRequestItems.map((pullRequest) => ({
        ...pullRequest,
        repository: repo.name
      }))
    ),
    summary: {
      totalRepos: repositories.length,
      totalOpenIssues: repositories.reduce((sum, repo) => sum + repo.issues.length, 0),
      totalOpenPullRequests: repositories.reduce(
        (sum, repo) => sum + repo.pullRequestItems.length,
        0
      )
    }
  });
}
