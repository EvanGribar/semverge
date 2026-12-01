import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { run } from "../src/action.js";
import { declaredChangeTypeSource, parseChange } from "../src/changes.js";
import { escapeTableCell, evaluatePullRequestReleaseCheck, MISSING_CHANGE_TYPE_MESSAGE, pullRequestReleaseCheckAnnotation, pullRequestReleaseCheckMarkdown } from "../src/pr-check.js";

describe("declared change type", () => {
  it("reads the type from a conventional title, a ship label or a semverge block", () => {
    expect(declaredChangeTypeSource({ title: "feat: add exports" })).toBe("title");
    expect(declaredChangeTypeSource({ title: "fix(cli)!: rename flag" })).toBe("title");
    expect(declaredChangeTypeSource({ title: "Add exports", labels: ["ship:feature"] })).toBe("label");
    expect(declaredChangeTypeSource({ title: "Add exports", body: "<!-- semverge\ntype: fix\n-->" })).toBe("metadata");
    expect(declaredChangeTypeSource({ title: "Tidy up", labels: ["ship:skip"] })).toBe("skip");
  });

  it("treats a plain title or an unknown conventional type as undeclared", () => {
    expect(declaredChangeTypeSource({ title: "Add exports" })).toBeUndefined();
    expect(declaredChangeTypeSource({ title: "release: add exports" })).toBeUndefined();
    expect(declaredChangeTypeSource({ title: "Add exports", labels: ["enhancement"] })).toBeUndefined();
  });
});

describe("pull request release check", () => {
  it("fails a pull request that does not state its change type", () => {
    const check = evaluatePullRequestReleaseCheck({ title: "Add exports", currentVersion: "1.2.3" });
    expect(check.status).toBe("fail");
    expect(check.message).toBe(MISSING_CHANGE_TYPE_MESSAGE);
    expect(check.nextVersion).toBeUndefined();
    expect(pullRequestReleaseCheckMarkdown(check, 4)).toContain("for #4: failed");
  });

  it("shows the bump, next version and notes lines for a feature", () => {
    const check = evaluatePullRequestReleaseCheck({
      title: "feat: add bulk exports",
      number: 12,
      url: "https://github.com/demo/repo/pull/12",
      currentVersion: "1.2.3",
      pendingChanges: [parseChange({ title: "fix: handle empty projects", source: "pull_request", number: 11 })]
    });
    expect(check).toMatchObject({ status: "pass", changeType: "feature", typeSource: "title", bump: "minor", releaseBump: "minor", currentVersion: "1.2.3", nextVersion: "1.3.0", pendingCounted: true });
    expect(check.notes).toEqual({
      changelogSection: "Features",
      changelogLine: "- [add bulk exports](https://github.com/demo/repo/pull/12) (#12)",
      customerSection: "New",
      customerLines: ["- add bulk exports."]
    });
    const markdown = pullRequestReleaseCheckMarkdown(check, 12);
    expect(markdown).toContain("| Bump from this PR | minor |");
    expect(markdown).toContain("| Next release | 1.2.3 → 1.3.0 (minor) |");
    expect(markdown).toContain("**Changelog, Features:**");
    expect(markdown).toContain("**Customer notes, New:**");
    expect(pullRequestReleaseCheckAnnotation(check)).toBe("This feature change causes a minor bump. Next release: 1.2.3 → 1.3.0. Changelog (Features): [add bulk exports](https://github.com/demo/repo/pull/12) (#12)");
  });

  it("lets pending changes raise the next release above this pull request's own bump", () => {
    const check = evaluatePullRequestReleaseCheck({
      title: "docs: fix a typo",
      currentVersion: "1.2.3",
      pendingChanges: [parseChange({ title: "feat!: drop Node 18", source: "pull_request" })]
    });
    expect(check).toMatchObject({ status: "pass", bump: "none", releaseBump: "major", nextVersion: "2.0.0" });
    expect(check.notes.customerSection).toBeUndefined();
    expect(pullRequestReleaseCheckMarkdown(check)).toContain("Not included in customer notes.");
  });

  it("uses customer copy and breaking impact from the pull request", () => {
    const check = evaluatePullRequestReleaseCheck({
      title: "Rename the export flag",
      labels: ["ship:breaking"],
      body: "<!-- semverge\ncustomer: The export flag is now --format.\naction: Replace --type with --format.\n-->",
      currentVersion: "1.2.3"
    });
    expect(check).toMatchObject({ status: "pass", typeSource: "label", breaking: true, bump: "major", nextVersion: "2.0.0" });
    expect(check.notes).toMatchObject({ changelogSection: "Breaking Changes", customerSection: "Changed", customerLines: ["- The export flag is now --format."] });
  });

  it("passes skipped pull requests without a version change", () => {
    const check = evaluatePullRequestReleaseCheck({ title: "Tidy CI", labels: ["ship:skip"], currentVersion: "1.2.3", pendingChanges: [] });
    expect(check).toMatchObject({ status: "pass", skipped: true, bump: "none", releaseBump: "none" });
    expect(check.nextVersion).toBeUndefined();
    expect(pullRequestReleaseCheckMarkdown(check)).toContain("no release yet; 1.2.3 stays current");
  });

  it("escapes backslashes before pipes in table cells", () => {
    expect(escapeTableCell("a\\|b\nc")).toBe("a\\\\\\|b c");
  });

  it("says when pending changes on the base branch were not counted", () => {
    const check = evaluatePullRequestReleaseCheck({ title: "fix: handle empty projects", currentVersion: "1.2.3" });
    expect(check).toMatchObject({ nextVersion: "1.2.4", pendingCounted: false });
    expect(pullRequestReleaseCheckMarkdown(check)).toContain("without changes already pending on the base branch");
  });
});

describe("pull request release check in the Action", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  async function runCheck(pullRequest: Record<string, unknown>) {
    const directory = mkdtempSync(join(tmpdir(), "semverge-pr-check-"));
    const eventPath = join(directory, "event.json");
    const outputPath = join(directory, "outputs.txt");
    const summaryPath = join(directory, "summary.md");
    writeFileSync(eventPath, JSON.stringify({ action: "opened", pull_request: pullRequest }));
    writeFileSync(outputPath, "");
    writeFileSync(summaryPath, "");
    const requests: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL, init?: RequestInit) => {
      const url = new URL(String(input));
      requests.push(`${init?.method ?? "GET"} ${url.pathname}`);
      if ((init?.method ?? "GET") !== "GET") {
        return new Response(JSON.stringify({ message: "writes are not allowed" }), { status: 403 });
      }
      if (url.pathname.endsWith("/tags")) {
        return new Response(JSON.stringify([{ name: "v1.2.3", commit: { sha: "tag-sha" } }]), { status: 200 });
      }
      if (url.pathname.endsWith("/compare/v1.2.3...base-sha")) {
        return new Response(JSON.stringify({ commits: [{ sha: "pending-sha", commit: { message: "fix: handle empty projects", author: { name: "Test", date: "2026-08-04T00:00:00Z" } }, html_url: "https://github.com/demo/repo/commit/pending-sha" }] }), { status: 200 });
      }
      if (url.pathname.endsWith("/commits/pending-sha/pulls")) {
        return new Response("[]", { status: 200 });
      }
      if (url.pathname.endsWith("/commits/pending-sha")) {
        return new Response(JSON.stringify({ sha: "pending-sha", files: [] }), { status: 200 });
      }
      if (url.pathname.includes("/contents/")) {
        return new Response(JSON.stringify({ message: "Not Found" }), { status: 404 });
      }
      return new Response(JSON.stringify({ message: `Unhandled ${url.pathname}` }), { status: 500 });
    }));
    const stdout = vi.spyOn(process.stdout, "write").mockImplementation(() => true);
    const environment: Record<string, string> = {
      GITHUB_API_URL: "https://api.github.test",
      GITHUB_REPOSITORY: "demo/repo",
      GITHUB_EVENT_NAME: "pull_request",
      GITHUB_EVENT_PATH: eventPath,
      GITHUB_OUTPUT: outputPath,
      GITHUB_STEP_SUMMARY: summaryPath,
      "INPUT_GITHUB-TOKEN": "test-token"
    };
    const previous = new Map<string, string | undefined>();
    for (const [key, value] of Object.entries(environment)) {
      previous.set(key, process.env[key]);
      process.env[key] = value;
    }
    let error: unknown;
    try {
      await run();
    } catch (caught) {
      error = caught;
    } finally {
      for (const [key, value] of previous) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
    const written = stdout.mock.calls.map(([chunk]) => String(chunk)).join("");
    const result = { error, requests, stdout: written, summary: readFileSync(summaryPath, "utf8"), outputs: readFileSync(outputPath, "utf8") };
    rmSync(directory, { recursive: true, force: true });
    return result;
  }

  const basePullRequest = {
    number: 12,
    body: "",
    html_url: "https://github.com/demo/repo/pull/12",
    state: "open",
    merged: false,
    merged_at: null,
    merge_commit_sha: "test-merge-sha",
    head: { ref: "feature", sha: "head-sha", repo: { full_name: "fork/repo" } },
    base: { ref: "main", sha: "base-sha" },
    labels: []
  };

  it("summarizes the bump and notes line without writing to GitHub", async () => {
    const result = await runCheck({ ...basePullRequest, title: "feat: add bulk exports" });
    expect(result.error).toBeUndefined();
    expect(result.requests.every((request) => request.startsWith("GET "))).toBe(true);
    expect(result.summary).toContain("SemVerge release check for #12: passed");
    expect(result.summary).toContain("| Next release | 1.2.3 → 1.3.0 (minor) |");
    expect(result.stdout).toContain("::notice title=SemVerge release check::This feature change causes a minor bump.");
    expect(result.outputs).toContain("minor");
    expect(result.outputs).toContain("1.3.0");
  });

  it("fails the check when the pull request does not state its change type", async () => {
    const result = await runCheck({ ...basePullRequest, title: "Add bulk exports" });
    expect(result.error).toBeInstanceOf(Error);
    expect((result.error as Error).message).toBe(MISSING_CHANGE_TYPE_MESSAGE);
    expect(result.summary).toContain("failed");
    expect(result.stdout).toContain("::error title=SemVerge release check::");
  });
});
