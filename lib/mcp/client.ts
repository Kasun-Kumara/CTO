import "server-only";

type MCPServerName = "github" | "vercel";
type MCPResource =
  | "github.data"
  | "github.issues"
  | "github.createIssue"
  | "vercel.deployments"
  | "vercel.logs"
  | "vercel.redeploy";

type MCPRequestPayload = {
  resource: MCPResource;
  params?: Record<string, string | number | boolean | undefined>;
};

type MCPServerConfig = {
  name: MCPServerName;
  endpoint: string;
  apiKey?: string;
};

type MCPError = {
  message: string;
  status?: number;
  details?: unknown;
};

type MCPResult<T> = {
  ok: boolean;
  server: MCPServerName;
  resource: MCPResource;
  data: T | null;
  error: MCPError | null;
};

export type GitHubRepoSummary = {
  id: string;
  name: string;
  owner: string;
  branch: string;
  stars: number;
  openIssues: number;
  pullRequests: number;
  lastCommitAt: string;
  description?: string;
  visibility?: string;
  url?: string;
  recentCommitMessage?: string;
  recentPullRequests?: GitHubPullRequest[];
};

export type GitHubIssue = {
  id: string;
  number: number;
  title: string;
  state: "open" | "closed";
  author: string;
  labels: string[];
  createdAt: string;
  url?: string;
};

export type GitHubPullRequest = {
  id: string;
  number: number;
  title: string;
  state: "open" | "closed" | "merged";
  author: string;
  createdAt: string;
  url?: string;
};

export type VercelDeployment = {
  id: string;
  projectName: string;
  environment: "production" | "preview" | "development";
  status: "success" | "failed" | "building" | "queued";
  url?: string;
  durationMs?: number;
  createdAt: string;
  branch?: string;
  commit?: string;
};

export type VercelLogEntry = {
  id: string;
  level: "info" | "warn" | "error";
  message: string;
  timestamp: string;
  source?: string;
};

type MCPGitHubDataResponse = {
  repositories: GitHubRepoSummary[];
};

type MCPRepoIssuesResponse = {
  repository: string;
  issues: GitHubIssue[];
};

type MCPVercelDeploymentsResponse = {
  deployments: VercelDeployment[];
};

type MCPVercelLogsResponse = {
  deploymentId?: string;
  logs: VercelLogEntry[];
};

type MCPCreateIssueResponse = {
  issue: {
    id: string;
    number?: number;
    title: string;
    url?: string;
    state?: string;
  };
};

type MCPRedeployResponse = {
  deployment: {
    id: string;
    projectName?: string;
    status: string;
    url?: string;
  };
};

type VercelDeploymentApiItem = {
  uid: string;
  name: string;
  url: string | null;
  created: number;
  readyState:
    | "QUEUED"
    | "BUILDING"
    | "ERROR"
    | "INITIALIZING"
    | "READY"
    | "CANCELED";
  target?: "production" | "preview" | string | null;
  project?: {
    id?: string;
    name?: string;
  };
  meta?: Record<string, string>;
  ready?: number;
  inspectorUrl?: string;
};

function getRequiredEnv(name: string) {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export function hasGitHubMcpConfig() {
  return Boolean(process.env.MCP_GITHUB_ENDPOINT?.trim());
}

export function hasVercelRestConfig() {
  return Boolean(process.env.VERCEL_API_TOKEN?.trim());
}

function getMCPServers(): Record<MCPServerName, MCPServerConfig> {
  return {
    github: {
      name: "github",
      endpoint: getRequiredEnv("MCP_GITHUB_ENDPOINT"),
      apiKey: process.env.MCP_GITHUB_API_KEY?.trim()
    },
    vercel: {
      name: "vercel",
      endpoint: "",
      apiKey: undefined
    }
  };
}

function buildHeaders(apiKey?: string) {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    Accept: "application/json"
  };

  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
    headers["x-api-key"] = apiKey;
  }

  return headers;
}

function buildVercelHeaders() {
  const token = getRequiredEnv("VERCEL_API_TOKEN");

  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
    "Content-Type": "application/json"
  };
}

function buildVercelQuery(params: Record<string, string | number | undefined>) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  });

  const teamId = process.env.VERCEL_TEAM_ID?.trim();
  const slug = process.env.VERCEL_TEAM_SLUG?.trim();

  if (teamId) {
    query.set("teamId", teamId);
  } else if (slug) {
    query.set("slug", slug);
  }

  return query.toString();
}

async function parseErrorDetails(response: Response) {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }

  try {
    return await response.text();
  } catch {
    return null;
  }
}

async function callMCPServer<T>(
  serverName: MCPServerName,
  payload: MCPRequestPayload
): Promise<MCPResult<T>> {
  try {
    const servers = getMCPServers();
    const server = servers[serverName];

    const response = await fetch(server.endpoint, {
      method: "POST",
      headers: buildHeaders(server.apiKey),
      body: JSON.stringify(payload),
      cache: "no-store"
    });

    if (!response.ok) {
      const details = await parseErrorDetails(response);

      return {
        ok: false,
        server: server.name,
        resource: payload.resource,
        data: null,
        error: {
          message: `MCP request failed with status ${response.status}.`,
          status: response.status,
          details
        }
      };
    }

    const data = (await response.json()) as T;

    return {
      ok: true,
      server: server.name,
      resource: payload.resource,
      data,
      error: null
    };
  } catch (error) {
    return {
      ok: false,
      server: serverName,
      resource: payload.resource,
      data: null,
      error: {
        message: error instanceof Error ? error.message : "Unknown MCP client error."
      }
    };
  }
}

function mapVercelStatus(
  readyState: VercelDeploymentApiItem["readyState"]
): VercelDeployment["status"] {
  if (readyState === "READY") {
    return "success";
  }

  if (readyState === "ERROR" || readyState === "CANCELED") {
    return "failed";
  }

  return "building";
}

function mapVercelEnvironment(target?: string | null): VercelDeployment["environment"] {
  if (target === "production") {
    return "production";
  }

  if (target === "development") {
    return "development";
  }

  return "preview";
}

function mapDeployment(item: VercelDeploymentApiItem): VercelDeployment {
  return {
    id: item.uid,
    projectName: item.project?.name || item.name,
    environment: mapVercelEnvironment(item.target),
    status: mapVercelStatus(item.readyState),
    url: item.url || undefined,
    durationMs:
      item.ready && item.created && item.ready > item.created ? item.ready - item.created : undefined,
    createdAt: new Date(item.created).toISOString(),
    branch:
      item.meta?.githubCommitRef ||
      item.meta?.gitlabCommitRef ||
      item.meta?.bitbucketCommitRef ||
      undefined,
    commit:
      item.meta?.githubCommitSha ||
      item.meta?.gitlabCommitSha ||
      item.meta?.bitbucketCommitSha ||
      undefined
  };
}

export async function getGitHubData(
  params: {
    organization?: string;
    repositories?: string[];
  } = {}
): Promise<MCPResult<MCPGitHubDataResponse>> {
  if (!hasGitHubMcpConfig()) {
    return {
      ok: false,
      server: "github",
      resource: "github.data",
      data: null,
      error: {
        message: "GitHub MCP server is not configured."
      }
    };
  }

  return callMCPServer<MCPGitHubDataResponse>("github", {
    resource: "github.data",
    params: {
      organization: params.organization,
      repositories: params.repositories?.join(",")
    }
  });
}

export async function getRepoIssues(
  params: {
    owner: string;
    repo: string;
    state?: "open" | "closed" | "all";
  }
): Promise<MCPResult<MCPRepoIssuesResponse>> {
  if (!hasGitHubMcpConfig()) {
    return {
      ok: false,
      server: "github",
      resource: "github.issues",
      data: null,
      error: {
        message: "GitHub MCP server is not configured."
      }
    };
  }

  return callMCPServer<MCPRepoIssuesResponse>("github", {
    resource: "github.issues",
    params: {
      owner: params.owner,
      repo: params.repo,
      state: params.state ?? "open"
    }
  });
}

export async function getVercelDeployments(
  params: {
    projectId?: string;
    environment?: "production" | "preview" | "development";
    limit?: number;
  } = {}
): Promise<MCPResult<MCPVercelDeploymentsResponse>> {
  if (!hasVercelRestConfig()) {
    return {
      ok: false,
      server: "vercel",
      resource: "vercel.deployments",
      data: null,
      error: {
        message: "VERCEL_API_TOKEN is not configured."
      }
    };
  }

  try {
    const query = buildVercelQuery({
      projectId: params.projectId,
      target: params.environment === "preview" ? undefined : params.environment,
      limit: params.limit || 10
    });
    const response = await fetch(`https://api.vercel.com/v6/deployments?${query}`, {
      headers: buildVercelHeaders(),
      cache: "no-store"
    });

    if (!response.ok) {
      const details = await parseErrorDetails(response);
      return {
        ok: false,
        server: "vercel",
        resource: "vercel.deployments",
        data: null,
        error: {
          message: `Vercel deployments request failed with status ${response.status}.`,
          status: response.status,
          details
        }
      };
    }

    const payload = (await response.json()) as { deployments?: VercelDeploymentApiItem[] };

    return {
      ok: true,
      server: "vercel",
      resource: "vercel.deployments",
      data: {
        deployments: (payload.deployments || []).map(mapDeployment)
      },
      error: null
    };
  } catch (error) {
    return {
      ok: false,
      server: "vercel",
      resource: "vercel.deployments",
      data: null,
      error: {
        message: error instanceof Error ? error.message : "Unknown Vercel API error."
      }
    };
  }
}

export async function getVercelLogs(
  params: {
    deploymentId: string;
    limit?: number;
    level?: "info" | "warn" | "error";
  }
): Promise<MCPResult<MCPVercelLogsResponse>> {
  if (!hasVercelRestConfig()) {
    return {
      ok: false,
      server: "vercel",
      resource: "vercel.logs",
      data: null,
      error: {
        message: "VERCEL_API_TOKEN is not configured."
      }
    };
  }

  try {
    const query = buildVercelQuery({
      direction: "backward",
      limit: params.limit || 40,
      builds: 1
    });
    const response = await fetch(
      `https://api.vercel.com/v3/deployments/${encodeURIComponent(params.deploymentId)}/events?${query}`,
      {
        headers: buildVercelHeaders(),
        cache: "no-store"
      }
    );

    if (!response.ok) {
      const details = await parseErrorDetails(response);
      return {
        ok: false,
        server: "vercel",
        resource: "vercel.logs",
        data: null,
        error: {
          message: `Vercel logs request failed with status ${response.status}.`,
          status: response.status,
          details
        }
      };
    }

    const payload = (await response.json()) as Array<Record<string, unknown>>;
    const logs: VercelLogEntry[] = payload.map((event, index) => {
        const level =
          typeof event.type === "string" && event.type.toLowerCase().includes("error")
            ? "error"
            : typeof event.type === "string" && event.type.toLowerCase().includes("warn")
              ? "warn"
              : "info";
        const message =
          typeof event.text === "string"
            ? event.text
            : typeof event.payload === "string"
              ? event.payload
              : JSON.stringify(event);
        const created =
          typeof event.created === "number"
            ? new Date(event.created).toISOString()
            : new Date().toISOString();

        return {
          id: `${params.deploymentId}-${index}`,
          level:
            params.level && params.level !== level
              ? params.level
              : level,
          message,
          timestamp: created,
          source: typeof event.type === "string" ? event.type : "build"
        };
      });

    return {
      ok: true,
      server: "vercel",
      resource: "vercel.logs",
      data: {
        deploymentId: params.deploymentId,
        logs
      },
      error: null
    };
  } catch (error) {
    return {
      ok: false,
      server: "vercel",
      resource: "vercel.logs",
      data: null,
      error: {
        message: error instanceof Error ? error.message : "Unknown Vercel API error."
      }
    };
  }
}

export async function createGitHubIssue(
  params: {
    owner: string;
    repo: string;
    title: string;
    body: string;
  }
): Promise<MCPResult<MCPCreateIssueResponse>> {
  if (!hasGitHubMcpConfig()) {
    return {
      ok: false,
      server: "github",
      resource: "github.createIssue",
      data: null,
      error: {
        message: "GitHub MCP server is not configured."
      }
    };
  }

  return callMCPServer<MCPCreateIssueResponse>("github", {
    resource: "github.createIssue",
    params: {
      owner: params.owner,
      repo: params.repo,
      title: params.title,
      body: params.body
    }
  });
}

export async function redeployVercelProject(
  params: {
    deploymentId?: string;
    projectId?: string;
    projectName?: string;
  }
): Promise<MCPResult<MCPRedeployResponse>> {
  if (!hasVercelRestConfig()) {
    return {
      ok: false,
      server: "vercel",
      resource: "vercel.redeploy",
      data: null,
      error: {
        message: "VERCEL_API_TOKEN is not configured."
      }
    };
  }

  if (!params.deploymentId) {
    return {
      ok: false,
      server: "vercel",
      resource: "vercel.redeploy",
      data: null,
      error: {
        message: "deploymentId is required to trigger a redeploy."
      }
    };
  }

  try {
    const query = buildVercelQuery({});
    const response = await fetch(`https://api.vercel.com/v13/deployments?${query}`, {
      method: "POST",
      headers: buildVercelHeaders(),
      body: JSON.stringify({
        name: params.projectName || params.projectId || "redeploy",
        project: params.projectId,
        deploymentId: params.deploymentId,
        target: "production"
      }),
      cache: "no-store"
    });

    if (!response.ok) {
      const details = await parseErrorDetails(response);
      return {
        ok: false,
        server: "vercel",
        resource: "vercel.redeploy",
        data: null,
        error: {
          message: `Vercel redeploy request failed with status ${response.status}.`,
          status: response.status,
          details
        }
      };
    }

    const payload = (await response.json()) as {
      id?: string;
      name?: string;
      url?: string;
      readyState?: string;
    };

    return {
      ok: true,
      server: "vercel",
      resource: "vercel.redeploy",
      data: {
        deployment: {
          id: payload.id || params.deploymentId,
          projectName: payload.name || params.projectName,
          status: payload.readyState || "QUEUED",
          url: payload.url || undefined
        }
      },
      error: null
    };
  } catch (error) {
    return {
      ok: false,
      server: "vercel",
      resource: "vercel.redeploy",
      data: null,
      error: {
        message: error instanceof Error ? error.message : "Unknown Vercel API error."
      }
    };
  }
}
