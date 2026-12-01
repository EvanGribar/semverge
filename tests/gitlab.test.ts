import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";
import { afterEach, describe, expect, it } from "vitest";
import { changeRequestFromEnvironment, gitlabChangeRequest } from "../src/ci-context.js";
import { runCli } from "../src/cli.js";
import { latestLocalReleaseTag, localChangesSince } from "../src/local-history.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const gitlabEnvironment = {
  GITLAB_CI: "true",
  CI_PROJECT_ID: "100",
  CI_PROJECT_URL: "https://gitlab.example/acme/app",
  CI_MERGE_REQUEST_IID: "12",
  CI_MERGE_REQUEST_PROJECT_ID: "100",
  CI_MERGE_REQUEST_SOURCE_PROJECT_ID: "100",
  CI_MERGE_REQUEST_PROJECT_URL: "https://gitlab.example/acme/app",
  CI_MERGE_REQUEST_TITLE: "feat: add bulk exports",
  CI_MERGE_REQUEST_DESCRIPTION: "Adds exports.",
  CI_MERGE_REQUEST_LABELS: "backend, ship:feature",
  CI_COMMIT_SHA: "0123456789abcdef0123456789abcdef01234567"
};

describe("GitLab merge request context", () => {
  it("reads the merge request from GitLab's predefined variables", () => {
    expect(gitlabChangeRequest({ ...gitlabEnvironment, CI_MERGE_REQUEST_DIFF_BASE_SHA: "base" })).toEqual({
      provider: "gitlab",
      number: 12,
      title: "feat: add bulk exports",
      body: "Adds exports.",
      labels: ["backend", "ship:feature"],
      url: "https://gitlab.example/acme/app/-/merge_requests/12",
      sha: gitlabEnvironment.CI_COMMIT_SHA,
      baseSha: "base",
      fromFork: false
    });
  });

  it("marks merge requests from forks", () => {
    expect(gitlabChangeRequest({ ...gitlabEnvironment, CI_MERGE_REQUEST_SOURCE_PROJECT_ID: "200" })?.fromFork).toBe(true);
  });

  it("ignores branch pipelines and other CI systems", () => {
    expect(gitlabChangeRequest({ GITLAB_CI: "true", CI_COMMIT_SHA: "abc" })).toBeUndefined();
    expect(gitlabChangeRequest({ GITHUB_ACTIONS: "true" })).toBeUndefined();
  });

  it("lets flags stand in for a merge request and requires a title", () => {
    expect(changeRequestFromEnvironment({}, { title: "fix: x", labels: "ship:fix", number: "4" })).toMatchObject({ provider: "manual", title: "fix: x", labels: ["ship:fix"], number: 4 });
    expect(() => changeRequestFromEnvironment({})).toThrow(/pass --title/);
  });
});

describe("semverge check and preview in a GitLab pipeline", () => {
  const saved = new Map<string, string | undefined>();
  let directory = "";

  afterEach(() => {
    for (const [key, value] of saved) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    saved.clear();
    if (directory) rmSync(directory, { recursive: true, force: true });
    directory = "";
  });

  function setEnvironment(values: Record<string, string | undefined>) {
    for (const [key, value] of Object.entries(values)) {
      if (!saved.has(key)) saved.set(key, process.env[key]);
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }

  function repository(): { base: string } {
    directory = mkdtempSync(join(tmpdir(), "semverge-gitlab-"));
    const git = (...args: string[]) => execFileSync("git", ["-c", "user.name=Test", "-c", "user.email=test@example.invalid", ...args], { cwd: directory, encoding: "utf8" }).trim();
    writeFileSync(join(directory, "package.json"), `${JSON.stringify({ name: "semverge-gitlab-fixture", version: "1.2.3", files: ["index.js"] }, null, 2)}\n`);
    writeFileSync(join(directory, "index.js"), "module.exports = 1;\n");
    git("init", "--quiet");
    git("add", ".");
    git("commit", "--quiet", "-m", "chore: initial release");
    git("tag", "v1.2.3");
    writeFileSync(join(directory, "index.js"), "module.exports = 2;\n");
    git("commit", "--quiet", "-am", "fix: handle empty projects");
    return { base: git("rev-parse", "HEAD") };
  }

  async function cli(args: string[]) {
    const stdout: string[] = [];
    const stderr: string[] = [];
    const code = await runCli(args, directory, { stdout: (message) => stdout.push(message), stderr: (message) => stderr.push(message) });
    return { code, stdout: stdout.join("\n"), stderr: stderr.join("\n") };
  }

  it("reads local tags and pending commits", async () => {
    const { base } = repository();
    expect(await latestLocalReleaseTag(directory, "v")).toEqual({ tag: "v1.2.3", version: "1.2.3" });
    expect((await localChangesSince(directory, "v1.2.3", base))?.map((change) => change.title)).toEqual(["fix: handle empty projects"]);
    expect(await localChangesSince(directory, "v1.2.3", "0000000000000000000000000000000000000000")).toBeUndefined();
  });

  it("passes a typed merge request and reports the next version", async () => {
    const { base } = repository();
    setEnvironment({ ...gitlabEnvironment, CI_MERGE_REQUEST_DIFF_BASE_SHA: base });
    const result = await cli(["check", "--json", "--report", "semverge.env"]);
    expect(result.code).toBe(0);
    const report = JSON.parse(result.stdout) as { provider: string; check: Record<string, unknown> };
    expect(report.provider).toBe("gitlab");
    expect(report.check).toMatchObject({ status: "pass", changeType: "feature", typeSource: "label", bump: "minor", currentVersion: "1.2.3", nextVersion: "1.3.0", pendingCounted: true });
    expect(readFileSync(join(directory, "semverge.env"), "utf8")).toBe("SEMVERGE_CHECK=pass\nSEMVERGE_CHANGE_TYPE=feature\nSEMVERGE_BUMP=minor\nSEMVERGE_CURRENT_VERSION=1.2.3\nSEMVERGE_NEXT_VERSION=1.3.0\n");
  });

  it("prints the summary with the merge request reference", async () => {
    const { base } = repository();
    setEnvironment({ ...gitlabEnvironment, CI_MERGE_REQUEST_DIFF_BASE_SHA: base });
    const result = await cli(["check"]);
    expect(result.stdout).toContain("### SemVerge release check for !12: passed");
    expect(result.stdout).toContain("[add bulk exports](https://gitlab.example/acme/app/-/merge_requests/12) (#12)");
  });

  it("fails a merge request that states no change type", async () => {
    const { base } = repository();
    setEnvironment({ ...gitlabEnvironment, CI_MERGE_REQUEST_TITLE: "Add bulk exports", CI_MERGE_REQUEST_LABELS: "backend", CI_MERGE_REQUEST_DIFF_BASE_SHA: base });
    const result = await cli(["check", "--report", "semverge.env"]);
    expect(result.code).toBe(1);
    expect(result.stderr).toContain("cannot tell what kind of change");
    expect(readFileSync(join(directory, "semverge.env"), "utf8")).toContain("SEMVERGE_CHECK=fail");
  });

  it("packs a preview named for the merge request", async () => {
    const { base } = repository();
    setEnvironment({ ...gitlabEnvironment, CI_MERGE_REQUEST_DIFF_BASE_SHA: base });
    const result = await cli(["preview"]);
    expect(result.code).toBe(0);
    expect(readdirSync(join(directory, ".semverge-preview"))).toEqual(["semverge-gitlab-fixture-1.3.0-pr.12.g0123456.tgz"]);
    expect(result.stdout).toContain("npm install ./semverge-gitlab-fixture-1.3.0-pr.12.g0123456.tgz");
    expect(JSON.parse(readFileSync(join(directory, "package.json"), "utf8")).version).toBe("1.2.3");
  }, 60_000);

  it("refuses to publish a preview of a fork's merge request", async () => {
    const { base } = repository();
    setEnvironment({ ...gitlabEnvironment, CI_MERGE_REQUEST_SOURCE_PROJECT_ID: "200", CI_MERGE_REQUEST_DIFF_BASE_SHA: base });
    const result = await cli(["preview", "--publish"]);
    expect(result.code).toBe(1);
    expect(result.stderr).toContain("does not publish previews of merge requests from forks");
    expect(existsSync(join(directory, ".semverge-preview"))).toBe(false);
  });
});

describe("GitLab CI template", () => {
  it("runs only in merge request pipelines with full history and tags", () => {
    const template = parseYaml(readFileSync(join(root, "templates/gitlab/semverge.gitlab-ci.yml"), "utf8")) as Record<string, Record<string, unknown>>;
    const base = template[".semverge"]!;
    expect(base.rules).toEqual([{ if: "$CI_PIPELINE_SOURCE == \"merge_request_event\"" }]);
    expect(base.variables).toMatchObject({ GIT_DEPTH: "0", GIT_FETCH_EXTRA_FLAGS: "--tags" });
    expect(template["semverge:check"]!.script).toEqual(["node \"$SEMVERGE_HOME/lib/cli.js\" check --report semverge.env"]);
    expect((template["semverge:check"]!.artifacts as Record<string, unknown>).reports).toEqual({ dotenv: "semverge.env" });
    expect(template["semverge:preview"]!.script).toEqual(["node \"$SEMVERGE_HOME/lib/cli.js\" preview"]);
    expect((base.variables as Record<string, string>).SEMVERGE_REF).toBe("v0");
    expect((base.before_script as string[]).join("\n")).toContain("https://github.com/EvanGribar/semverge.git");
    expect(readFileSync(join(root, "templates/gitlab/semverge.gitlab-ci.yml"), "utf8")).not.toMatch(/npx --yes "?semverge|NPM_TOKEN/);
    expect(readFileSync(join(root, "templates/gitlab/semverge.gitlab-ci.yml"), "utf8")).not.toContain("--publish\n");
  });
});
