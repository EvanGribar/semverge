// Reads the change under review from a CI system's environment, so the release check and
// preview builds can run outside GitHub Actions. Only predefined CI variables are read.

export type CiProvider = "gitlab" | "manual";

export interface ChangeRequestContext {
  provider: CiProvider;
  number?: number;
  title: string;
  body: string;
  labels: string[];
  url?: string;
  /** Commit under review. */
  sha?: string;
  /** Commit of the target branch that the change will merge into. */
  baseSha?: string;
  /** True when the change comes from a fork of the project. */
  fromFork: boolean;
}

export interface ChangeRequestOverrides {
  title?: string;
  body?: string;
  labels?: string;
  number?: string;
  sha?: string;
  baseSha?: string;
}

function labels(value: string | undefined): string[] {
  return (value ?? "").split(",").map((label) => label.trim()).filter(Boolean);
}

function positiveInteger(value: string | undefined): number | undefined {
  if (!value || !/^\d+$/.test(value.trim())) return undefined;
  const parsed = Number(value.trim());
  return parsed > 0 ? parsed : undefined;
}

function defined<T extends Record<string, unknown>>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, item]) => item !== undefined && item !== "")) as T;
}

/**
 * GitLab merge request pipelines set CI_MERGE_REQUEST_* variables. GitLab truncates
 * CI_MERGE_REQUEST_DESCRIPTION, so a semverge block belongs near the top of the description.
 */
export function gitlabChangeRequest(environment: Record<string, string | undefined>): ChangeRequestContext | undefined {
  if (environment.GITLAB_CI !== "true" || !environment.CI_MERGE_REQUEST_IID) {
    return undefined;
  }
  const number = positiveInteger(environment.CI_MERGE_REQUEST_IID);
  const projectUrl = environment.CI_MERGE_REQUEST_PROJECT_URL ?? environment.CI_PROJECT_URL;
  const sourceProject = environment.CI_MERGE_REQUEST_SOURCE_PROJECT_ID;
  const targetProject = environment.CI_MERGE_REQUEST_PROJECT_ID ?? environment.CI_PROJECT_ID;
  return {
    provider: "gitlab",
    title: environment.CI_MERGE_REQUEST_TITLE ?? "",
    body: environment.CI_MERGE_REQUEST_DESCRIPTION ?? "",
    labels: labels(environment.CI_MERGE_REQUEST_LABELS),
    fromFork: Boolean(sourceProject && targetProject && sourceProject !== targetProject),
    ...defined({
      number,
      url: projectUrl && number ? `${projectUrl.replace(/\/$/, "")}/-/merge_requests/${number}` : undefined,
      sha: environment.CI_COMMIT_SHA,
      baseSha: environment.CI_MERGE_REQUEST_DIFF_BASE_SHA ?? environment.CI_MERGE_REQUEST_TARGET_BRANCH_SHA
    })
  };
}

export function changeRequestFromEnvironment(environment: Record<string, string | undefined>, overrides: ChangeRequestOverrides = {}): ChangeRequestContext {
  const detected = gitlabChangeRequest(environment) ?? { provider: "manual" as const, title: "", body: "", labels: [], fromFork: false };
  const context: ChangeRequestContext = {
    ...detected,
    ...(overrides.title !== undefined ? { title: overrides.title } : {}),
    ...(overrides.body !== undefined ? { body: overrides.body } : {}),
    ...(overrides.labels !== undefined ? { labels: labels(overrides.labels) } : {}),
    ...defined({ number: positiveInteger(overrides.number), sha: overrides.sha, baseSha: overrides.baseSha })
  };
  if (!context.title.trim()) {
    throw new Error("SemVerge found no change to check. Run it in a GitLab merge request pipeline, or pass --title.");
  }
  return context;
}
