import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { run } from "../src/action.js";
import { compareVersions, isVersion } from "../src/semver.js";
import { snapshotBaseVersion, snapshotDistTag, snapshotVersion, withPackageVersion } from "../src/snapshot.js";

describe("preview versions", () => {
  it("names the pull request and commit and sorts below the release it previews", () => {
    const version = snapshotVersion({ baseVersion: "1.3.0", pullRequest: 42, sha: "1A2B3C4D5E6F" });
    expect(version).toBe("1.3.0-pr.42.g1a2b3c4");
    expect(isVersion(version)).toBe(true);
    expect(compareVersions(version, "1.3.0")).toBeLessThan(0);
    expect(compareVersions(version, "1.2.9")).toBeGreaterThan(0);
  });

  it("stays valid semver when the short SHA is all digits with a leading zero", () => {
    const version = snapshotVersion({ baseVersion: "1.3.0", pullRequest: 7, sha: "0123456789" });
    expect(version).toBe("1.3.0-pr.7.g0123456");
    expect(isVersion(version)).toBe(true);
  });

  it("replaces a prerelease channel on the base version", () => {
    expect(snapshotVersion({ baseVersion: "2.0.0-beta.3", pullRequest: 9, sha: "abcdef0" })).toBe("2.0.0-pr.9.gabcdef0");
  });

  it("rejects input it cannot turn into a version", () => {
    expect(() => snapshotVersion({ baseVersion: "next", pullRequest: 1, sha: "abcdef0" })).toThrow(/not valid semver/);
    expect(() => snapshotVersion({ baseVersion: "1.0.0", pullRequest: 0, sha: "abcdef0" })).toThrow(/pull request number/);
    expect(() => snapshotVersion({ baseVersion: "1.0.0", pullRequest: 1, sha: "main" })).toThrow(/commit SHA/);
  });

  it("previews the planned version, or the next patch when nothing is planned", () => {
    expect(snapshotBaseVersion("1.3.0", "1.2.3")).toBe("1.3.0");
    expect(snapshotBaseVersion(undefined, "1.2.3")).toBe("1.2.4");
    expect(() => snapshotBaseVersion(undefined, undefined)).toThrow(/current version/);
  });

  it("rewrites only the version and keeps the file's indentation", () => {
    const original = "{\n    \"name\": \"demo\",\n    \"version\": \"1.0.0\",\n    \"private\": false\n}\n";
    expect(withPackageVersion(original, "1.1.0-pr.1.gabcdef0")).toBe("{\n    \"name\": \"demo\",\n    \"version\": \"1.1.0-pr.1.gabcdef0\",\n    \"private\": false\n}\n");
    expect(snapshotDistTag(42)).toBe("pr-42");
  });
});

describe("preview builds in the Action", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  async function runPreview(options: { publish?: boolean; headRepository?: string } = {}) {
    const directory = mkdtempSync(join(tmpdir(), "semverge-preview-"));
    const workspace = join(directory, "workspace");
    const { mkdirSync } = await import("node:fs");
    mkdirSync(workspace);
    const manifest = `${JSON.stringify({ name: "semverge-preview-fixture", version: "1.2.3", files: ["index.js"] }, null, 2)}\n`;
    writeFileSync(join(workspace, "package.json"), manifest);
    writeFileSync(join(workspace, "index.js"), "module.exports = 1;\n");
    const eventPath = join(directory, "event.json");
    const outputPath = join(directory, "outputs.txt");
    const summaryPath = join(directory, "summary.md");
    writeFileSync(eventPath, JSON.stringify({
      action: "synchronize",
      pull_request: {
        number: 42,
        title: "feat: add bulk exports",
        body: "",
        html_url: "https://github.com/demo/repo/pull/42",
        state: "open",
        merged: false,
        merged_at: null,
        merge_commit_sha: "test-merge-sha",
        head: { ref: "feature", sha: "0123456789abcdef", repo: { full_name: options.headRepository ?? "demo/repo" } },
        base: { ref: "main", sha: "base-sha" },
        labels: []
      }
    }));
    writeFileSync(outputPath, "");
    writeFileSync(summaryPath, "");
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL) => {
      const url = new URL(String(input));
      if (url.pathname.endsWith("/tags")) {
        return new Response(JSON.stringify([{ name: "v1.2.3", commit: { sha: "tag-sha" } }]), { status: 200 });
      }
      if (url.pathname.endsWith("/compare/v1.2.3...base-sha")) {
        return new Response(JSON.stringify({ commits: [] }), { status: 200 });
      }
      return new Response(JSON.stringify({ message: "Not Found" }), { status: 404 });
    }));
    const stdout = vi.spyOn(process.stdout, "write").mockImplementation(() => true);
    const environment: Record<string, string> = {
      GITHUB_API_URL: "https://api.github.test",
      GITHUB_REPOSITORY: "demo/repo",
      GITHUB_EVENT_NAME: "pull_request",
      GITHUB_EVENT_PATH: eventPath,
      GITHUB_OUTPUT: outputPath,
      GITHUB_STEP_SUMMARY: summaryPath,
      GITHUB_WORKSPACE: workspace,
      "INPUT_GITHUB-TOKEN": "test-token",
      INPUT_SNAPSHOT: "true",
      "INPUT_SNAPSHOT-PUBLISH": options.publish ? "true" : "false"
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
    const result = {
      error,
      stdout: stdout.mock.calls.map(([chunk]) => String(chunk)).join(""),
      summary: readFileSync(summaryPath, "utf8"),
      outputs: readFileSync(outputPath, "utf8"),
      manifestAfter: readFileSync(join(workspace, "package.json"), "utf8"),
      manifest,
      tarballs: existsSync(join(workspace, ".semverge-preview")) ? readdirSync(join(workspace, ".semverge-preview")) : []
    };
    rmSync(directory, { recursive: true, force: true });
    return result;
  }

  it("packs the package at the preview version and restores package.json", async () => {
    const result = await runPreview();
    expect(result.error).toBeUndefined();
    expect(result.tarballs).toEqual(["semverge-preview-fixture-1.3.0-pr.42.g0123456.tgz"]);
    expect(result.manifestAfter).toBe(result.manifest);
    expect(result.outputs).toContain("1.3.0-pr.42.g0123456");
    expect(result.summary).toContain("npm install ./semverge-preview-fixture-1.3.0-pr.42.g0123456.tgz");
    expect(result.stdout).toContain("::notice title=SemVerge preview build::semverge-preview-fixture@1.3.0-pr.42.g0123456, attached to this run as a tarball.");
    expect(result.stdout).not.toContain("title=SemVerge release check");
  }, 60_000);

  it("refuses to publish a preview of a fork's pull request", async () => {
    const result = await runPreview({ publish: true, headRepository: "someone/fork" });
    expect((result.error as Error).message).toMatch(/does not publish previews of pull requests from forks/);
    expect(result.tarballs).toHaveLength(0);
  }, 60_000);
});
