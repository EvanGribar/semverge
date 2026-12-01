import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { parseInterfaceDocument, readInterfaceFile, sameInterface, splitCommand, type AgentInterfaceConfig, type AgentInterfaceSnapshot, type ServerTarget } from "./agent-interface.js";
import { bumpForChange, parseChange } from "./changes.js";
import { diffInterfaces, type InterfaceDiff } from "./interface-diff.js";
import { interfaceReportMarkdown } from "./interface-report.js";
import { snapshotServer } from "./mcp-probe.js";
import type { BumpLevel } from "./types.js";

export interface CaptureOptions {
  /** A command line that starts a local stdio server, overriding the configuration. */
  command?: string;
  /** A remote server URL, overriding the configuration. */
  url?: string;
  /** Read the interface from a JSON file instead of starting a server. */
  from?: string;
}

export function targetFor(config: AgentInterfaceConfig, options: CaptureOptions): ServerTarget | undefined {
  if (options.command && options.url) throw new Error("Use either --command or --url, not both.");
  if (options.command) return { ...splitCommand(options.command), timeoutMs: config.server?.timeoutMs };
  if (options.url) {
    if (!/^https?:\/\//i.test(options.url)) throw new Error("--url must start with http:// or https://");
    return { url: options.url, headers: config.server && "headers" in config.server ? config.server.headers : {}, timeoutMs: config.server?.timeoutMs };
  }
  return config.server;
}

/** Reads what agents currently see: from a JSON file, or by starting or calling the server. */
export async function captureInterface(cwd: string, config: AgentInterfaceConfig, options: CaptureOptions = {}): Promise<AgentInterfaceSnapshot> {
  if (options.from) {
    const content = await readFile(resolve(cwd, options.from), "utf8");
    return parseInterfaceDocument(content, options.from, config.ignore);
  }
  const target = targetFor(config, options);
  if (!target) {
    throw new Error("SemVerge doesn't know how to reach your MCP server. Add agentInterface.server to .semverge.yml, or pass --command \"<how you start it>\" or --url <address>.");
  }
  return snapshotServer(target, cwd, config.ignore);
}

export async function packageVersion(cwd: string): Promise<string | undefined> {
  try {
    const manifest = JSON.parse(await readFile(join(cwd, "package.json"), "utf8")) as { version?: unknown };
    return typeof manifest.version === "string" ? manifest.version : undefined;
  } catch {
    return undefined;
  }
}

export type GateFailOn = "breaking" | "changes" | "never";
export const GATE_FAIL_ON: GateFailOn[] = ["breaking", "changes", "never"];

export interface GateInput {
  /** What the base branch had saved, when it had a saved file. */
  base?: AgentInterfaceSnapshot;
  /** What the pull request's saved file says. */
  saved?: AgentInterfaceSnapshot;
  /** What the server actually shows at the pull request's commit. */
  live: AgentInterfaceSnapshot;
  pullRequest?: { title: string; labels?: string[]; body?: string };
  failOn?: GateFailOn;
  file: string;
  currentVersion?: string;
}

export interface GateResult {
  status: "pass" | "fail";
  problems: string[];
  diff: InterfaceDiff;
  declaredBump?: BumpLevel;
  markdown: string;
}

const RANK: Record<BumpLevel, number> = { none: 0, patch: 1, minor: 2, major: 3 };

/**
 * The pull-request check. It passes when the saved interface file is current and
 * the pull request's declared change type is at least as big as what the
 * interface change actually requires.
 */
export function evaluateInterfaceGate(input: GateInput): GateResult {
  const failOn = input.failOn ?? "breaking";
  const problems: string[] = [];
  const diff = input.base ? diffInterfaces(input.base, input.live) : diffInterfaces(input.live, input.live);

  if (!input.saved) {
    problems.push(`There is no saved ${input.file} yet. Run \`semverge interface snapshot\` and commit the file, so future changes can be compared against it.`);
  } else if (!sameInterface(input.saved, input.live)) {
    problems.push(`${input.file} doesn't match what the server shows. Run \`semverge interface snapshot\` and commit the update, so reviewers can see exactly what agents will see.`);
  }

  let declaredBump: BumpLevel | undefined;
  if (input.pullRequest) {
    declaredBump = bumpForChange(parseChange({ source: "pull_request", title: input.pullRequest.title, labels: input.pullRequest.labels, body: input.pullRequest.body }));
    if (failOn === "breaking" && diff.requiredBump === "major" && declaredBump !== "major") {
      problems.push("This pull request breaks agents, but nothing in its title, labels or description says so. Add `!` to the title (for example `feat!: rename search tool`) or the `ship:breaking` label, so the release becomes a major version. Or keep the old names working for one more release.");
    } else if (failOn === "changes" && (diff.requiredBump === "major" || diff.requiredBump === "minor") && RANK[declaredBump] < RANK[diff.requiredBump]) {
      problems.push(diff.requiredBump === "major"
        ? "This pull request breaks agents, but nothing in its title, labels or description says so. Add `!` to the title or the `ship:breaking` label."
        : "This pull request adds things agents can use, but its title doesn't say so. Start the title with `feat:` so the release becomes a minor version.");
    }
  }

  const status = failOn !== "never" && problems.length > 0 ? "fail" : "pass";
  const sections = [interfaceReportMarkdown(diff, { currentVersion: input.currentVersion })];
  if (!input.base) {
    sections.push(`_The base branch has no saved ${input.file}, so there was nothing to compare against yet._\n`);
  }
  if (problems.length > 0) {
    sections.push(`#### ${status === "fail" ? "Why this check failed" : "Things to fix (not enforced)"}\n\n${problems.map((problem) => `- ${problem}`).join("\n")}\n`);
  } else {
    sections.push("Check passed.\n");
  }
  return { status, problems, diff, ...(declaredBump ? { declaredBump } : {}), markdown: sections.join("\n") };
}

/**
 * Compares the saved interface file in the working copy with the version committed at HEAD.
 * Starts no server and runs no configured command: only `git show` reads the committed file.
 */
export async function compareSavedWithCommitted(cwd: string, config: AgentInterfaceConfig): Promise<{ saved?: AgentInterfaceSnapshot; committed?: AgentInterfaceSnapshot; diff?: InterfaceDiff }> {
  const saved = await readInterfaceFile(resolve(cwd, config.file), config.ignore);
  if (!saved) return {};
  const committedContent = await committedFile(cwd, config.file);
  if (committedContent === undefined) return { saved };
  const committed = parseInterfaceDocument(committedContent, `${config.file} at HEAD`, config.ignore);
  return { saved, committed, diff: diffInterfaces(committed, saved) };
}

async function committedFile(cwd: string, file: string): Promise<string | undefined> {
  const { execFile } = await import("node:child_process");
  const path = file.replace(/\\/g, "/").replace(/^\.\//, "");
  return await new Promise((resolve) => {
    execFile("git", ["show", `HEAD:${path}`], { cwd, maxBuffer: 64 * 1024 * 1024 }, (error, stdout) => resolve(error ? undefined : stdout));
  });
}
