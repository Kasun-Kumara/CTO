import {
  getGitHubData,
  getRepoIssues,
  getVercelDeployments,
  hasGitHubMcpConfig
} from "@/lib/mcp/client";

export type AICtoMcpContext = {
  deployments: Array<{
    id: string;
    project: string;
    environment: string;
    status: string;
    createdAt: string;
    durationMs?: number;
    url?: string;
  }>;
  githubActivity: {
    repositories: Array<{
      name: string;
      owner: string;
      branch: string;
      stars: number;
      openIssues: number;
      lastCommitAt: string;
      recentCommitMessage?: string;
    }>;
    issues: Array<{
      repository: string;
      title: string;
      state: string;
      author: string;
      createdAt: string;
    }>;
  };
};

const fallbackContext: AICtoMcpContext = {
  deployments: [
    {
      id: "dep_4ac1",
      project: "pulseboard-growth",
      environment: "preview",
      status: "failed",
      createdAt: "2026-05-03T09:00:00.000Z",
      durationMs: 58000,
      url: "pulseboard-growth-git-webinar-funnel.vercel.app"
    },
    {
      id: "dep_4ad2",
      project: "pulseboard-app",
      environment: "production",
      status: "success",
      createdAt: "2026-05-03T09:12:00.000Z",
      durationMs: 96000,
      url: "pulseboard-app.vercel.app"
    }
  ],
  githubActivity: {
    repositories: [
      {
        name: "pulseboard-app",
        owner: "pulseboard",
        branch: "main",
        stars: 184,
        openIssues: 9,
        lastCommitAt: "2026-05-03T09:10:00.000Z",
        recentCommitMessage: "fix(checkout): restore session handoff after pricing selection"
      },
      {
        name: "pulseboard-api",
        owner: "pulseboard",
        branch: "release/canary",
        stars: 127,
        openIssues: 6,
        lastCommitAt: "2026-05-03T08:55:00.000Z",
        recentCommitMessage: "perf(api): split onboarding reads from batch inference traffic"
      }
    ],
    issues: [
      {
        repository: "pulseboard-app",
        title: "Checkout bug causing 12% drop in conversions",
        state: "open",
        author: "Revenue Systems",
        createdAt: "2026-05-03T08:58:00.000Z"
      },
      {
        repository: "pulseboard-growth",
        title: "Preview deploy missing billing secret",
        state: "open",
        author: "Growth UX",
        createdAt: "2026-05-03T08:51:00.000Z"
      }
    ]
  }
};

export async function getAICtoMcpContext(): Promise<AICtoMcpContext> {
  const deploymentsResponse = await getVercelDeployments({ limit: 5 });

  if (!deploymentsResponse.ok || !deploymentsResponse.data) {
    return fallbackContext;
  }

  if (!hasGitHubMcpConfig()) {
    return {
      deployments: deploymentsResponse.data.deployments.slice(0, 5).map((deployment) => ({
        id: deployment.id,
        project: deployment.projectName,
        environment: deployment.environment,
        status: deployment.status,
        createdAt: deployment.createdAt,
        durationMs: deployment.durationMs,
        url: deployment.url
      })),
      githubActivity: fallbackContext.githubActivity
    };
  }

  const githubResponse = await getGitHubData();

  if (!githubResponse.ok || !githubResponse.data) {
    return {
      deployments: deploymentsResponse.data.deployments.slice(0, 5).map((deployment) => ({
        id: deployment.id,
        project: deployment.projectName,
        environment: deployment.environment,
        status: deployment.status,
        createdAt: deployment.createdAt,
        durationMs: deployment.durationMs,
        url: deployment.url
      })),
      githubActivity: fallbackContext.githubActivity
    };
  }

  const repositories = githubResponse.data.repositories.slice(0, 4);
  const issueResponses = await Promise.all(
    repositories.slice(0, 3).map((repo) =>
      getRepoIssues({
        owner: repo.owner,
        repo: repo.name,
        state: "open"
      })
    )
  );

  return {
    deployments: deploymentsResponse.data.deployments.slice(0, 5).map((deployment) => ({
      id: deployment.id,
      project: deployment.projectName,
      environment: deployment.environment,
      status: deployment.status,
      createdAt: deployment.createdAt,
      durationMs: deployment.durationMs,
      url: deployment.url
    })),
    githubActivity: {
      repositories: repositories.map((repo) => ({
        name: repo.name,
        owner: repo.owner,
        branch: repo.branch,
        stars: repo.stars,
        openIssues: repo.openIssues,
        lastCommitAt: repo.lastCommitAt,
        recentCommitMessage: repo.recentCommitMessage
      })),
      issues: issueResponses.flatMap((response, index) =>
        response.ok && response.data
          ? response.data.issues.slice(0, 3).map((issue) => ({
              repository:
                repositories[index]?.name ||
                (response.data ? response.data.repository : "unknown") ||
                "unknown",
              title: issue.title,
              state: issue.state,
              author: issue.author,
              createdAt: issue.createdAt
            }))
          : []
      )
    }
  };
}
