import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { parse as parseYaml } from "yaml";
import { describe, expect, it } from "vitest";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function yamlFile(path: string): Record<string, unknown> {
  const value: unknown = parseYaml(readFileSync(join(root, path), "utf8"));
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${path} must contain a YAML object`);
  }
  return value as Record<string, unknown>;
}

describe("repository trust surfaces", () => {
  it("keeps required policy and issue files present", () => {
    for (const path of ["AGENTS.md", "CLAUDE.md", "LICENSE", "SECURITY.md", "CONTRIBUTING.md", "CODE_OF_CONDUCT.md", "docs/ai.md", "docs/customer-communication.md", "docs/public-consumer.md", "docs/vercel.md", "website/index.html", "website/styles.css", "website/vercel.json", ".github/dependabot.yml", ".github/ISSUE_TEMPLATE/config.yml", ".github/ISSUE_TEMPLATE/bug_report.yml", ".github/ISSUE_TEMPLATE/feature_request.yml", ".github/pull_request_template.md", "fixtures/external-consumer/.github/workflows/semverge.yml"]) {
      expect(existsSync(join(root, path)), path).toBe(true);
    }
  });

  it("keeps coding-agent instructions present, portable, and accurate", () => {
    const agents = readFileSync(join(root, "AGENTS.md"), "utf8");
    expect(agents).toContain("pnpm verify");
    expect(readFileSync(join(root, "CLAUDE.md"), "utf8")).toContain("@AGENTS.md");
    const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { scripts: Record<string, string> };
    for (const [, script] of agents.matchAll(/`pnpm ([a-z:]+)\b/g)) {
      if (script === "install" || script === "vitest") continue;
      expect(manifest.scripts[script!], `AGENTS.md references pnpm ${script}`).toBeTruthy();
    }
    for (const path of ["AGENTS.md", ".agents/rules/semverge.md", ".agents/skills/semverge-workflows/SKILL.md", "docs/agent-first.md", "docs/REFERENCE.md"]) {
      const content = readFileSync(join(root, path), "utf8");
      expect(content, `${path} must not link to a local machine path`).not.toMatch(/file:\/\/\//);
    }
    for (const path of [".agents/rules/semverge.md", ".agents/skills/semverge-workflows/SKILL.md"]) {
      expect(readFileSync(join(root, path), "utf8"), `${path} must use pnpm in the root package`).not.toMatch(/\bnpm run (test|typecheck|build|bundle)\b/);
    }
  });

  it("keeps the public static site explicitly Vercel-compatible and hardened", () => {
    const vercel = JSON.parse(readFileSync(join(root, "website/vercel.json"), "utf8")) as Record<string, unknown>;
    expect(vercel.$schema).toBe("https://openapi.vercel.sh/vercel.json");
    expect(vercel.framework).toBeNull();
    expect(vercel.cleanUrls).toBe(true);
    expect(vercel.headers).toBeInstanceOf(Array);
    expect(readFileSync(join(root, "website/index.html"), "utf8")).not.toContain("style=");
  });

  it("keeps action workflows syntactically valid and explicitly permissioned", () => {
    const ci = yamlFile(".github/workflows/ci.yml");
    const security = yamlFile(".github/workflows/security.yml");
    const ciJobs = ci.jobs as Record<string, unknown>;
    const verify = ciJobs.verify as Record<string, unknown>;
    const verifySteps = verify.steps as Array<Record<string, unknown>>;
    expect(verifySteps.some((step) => step.run === "git diff --exit-code -- dist/index.cjs dist/index.cjs.map")).toBe(true);
    expect((security.permissions as Record<string, unknown>).contents).toBe("read");
    expect((security.jobs as Record<string, unknown>).codeql).toBeTruthy();
    expect((security.jobs as Record<string, unknown>)["dependency-review"]).toBeTruthy();
  });

  it("keeps release execution out of unmerged pull-request workflows", () => {
    const release = yamlFile(".github/workflows/release.yml");
    const job = (release.jobs as Record<string, unknown>).semverge as Record<string, unknown>;
    expect(job.if).toBe("github.event_name != 'pull_request' || github.event.pull_request.merged == true");
  });

  it("releases SemVerge to npm with SemVerge, with provenance, on a supported runtime", () => {
    const action = yamlFile("action.yml");
    expect((action.runs as Record<string, unknown>).using).toBe("node24");
    const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { scripts: Record<string, string>; files: string[]; bin: Record<string, string> };
    expect(manifest.scripts.bundle).toContain("--target=node24");
    expect(manifest.scripts.prepack).toBe("pnpm build");
    expect(manifest.files).toContain("lib");
    expect(manifest.bin.semverge).toBe("lib/cli.js");

    const config = yamlFile(".semverge.yml");
    const npm = ((config.publishing as Record<string, unknown>).npm as Record<string, unknown>);
    expect(npm).toEqual({ enabled: true, provenance: true });

    const release = yamlFile(".github/workflows/release.yml");
    expect((release.permissions as Record<string, unknown>)["id-token"]).toBe("write");
    const steps = ((release.jobs as Record<string, unknown>).semverge as Record<string, unknown>).steps as Array<Record<string, unknown>>;
    const setupNode = steps.find((step) => typeof step.uses === "string" && step.uses.startsWith("actions/setup-node@"));
    expect((setupNode?.with as Record<string, unknown>)["node-version"]).toBe(24);
    expect((setupNode?.with as Record<string, unknown>)["registry-url"]).toBe("https://registry.npmjs.org");
    const semverge = steps.find((step) => step.uses === "EvanGribar/semverge@main");
    expect((semverge?.env as Record<string, unknown>).NODE_AUTH_TOKEN).toBe("${{ secrets.NPM_TOKEN }}");
  });

  it("runs the pull request release check read-only and without pull_request_target", () => {
    const content = readFileSync(join(root, ".github/workflows/release-check.yml"), "utf8");
    const workflow = yamlFile(".github/workflows/release-check.yml");
    expect(content).not.toContain("pull_request_target");
    expect(content).not.toContain("secrets.");
    expect(workflow.permissions).toEqual({ contents: "read", "pull-requests": "read" });
    const job = (workflow.jobs as Record<string, unknown>)["release-check"] as Record<string, unknown>;
    expect(job.permissions).toBeUndefined();
  });

  it("runs the recovery demo in CI and requires it", () => {
    const ci = yamlFile(".github/workflows/ci.yml");
    const jobs = ci.jobs as Record<string, Record<string, unknown>>;
    const steps = jobs["recovery-demo"]?.steps as Array<Record<string, unknown>>;
    expect(steps.some((step) => step.run === "npm run demo")).toBe(true);
    expect(jobs["required-ci"]?.needs).toContain("recovery-demo");
    expect(existsSync(join(root, "demo/recovery/package-lock.json"))).toBe(true);
  });

  it("builds pull request previews read-only, without secrets or publishing", () => {
    const content = readFileSync(join(root, ".github/workflows/preview.yml"), "utf8");
    const workflow = yamlFile(".github/workflows/preview.yml");
    expect(content).not.toContain("pull_request_target");
    expect(content).not.toContain("secrets.");
    expect(content).not.toContain("snapshot-publish");
    expect(workflow.permissions).toEqual({ contents: "read", "pull-requests": "read" });
  });

  it("keeps the external-consumer proof pinned and read-only", () => {
    const path = "fixtures/external-consumer/.github/workflows/semverge.yml";
    const content = readFileSync(join(root, path), "utf8");
    const workflow = yamlFile(path);
    const permissions = workflow.permissions as Record<string, unknown>;
    const job = (workflow.jobs as Record<string, unknown>).plan as Record<string, unknown>;
    const steps = job.steps as Array<Record<string, unknown>>;
    const actionStep = steps.find((step) => step.uses === "EvanGribar/semverge@v0");

    expect(permissions).toEqual({ contents: "read", "pull-requests": "read" });
    expect(actionStep).toBeTruthy();
    expect((actionStep?.with as Record<string, unknown>)?.["dry-run"]).toBe("true");
    expect(content).toContain("github.token");
    expect(content).not.toContain("secrets.");
  });
});
