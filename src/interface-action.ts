import { execFile } from "node:child_process";
import { appendFileSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { promisify } from "node:util";
import { parseInterfaceDocument, readAgentInterfaceConfig, readInterfaceFile, serializeInterface, writeInterfaceFile } from "./agent-interface.js";
import { captureInterface, evaluateInterfaceGate, GATE_FAIL_ON, packageVersion, type GateFailOn } from "./interface-check.js";
import { diffInterfaces } from "./interface-diff.js";
import { interfaceReportMarkdown, interfaceVerdict } from "./interface-report.js";

/**
 * GitHub Action entry for `EvanGribar/semverge/agent-interface`.
 *
 * On pull requests it compares the base branch's saved interface with what the
 * server shows at the pull request's commit, writes a plain-language summary,
 * and fails when a breaking change isn't declared or the saved file is stale.
 * On any other event (for example a schedule) it compares the live server with
 * the saved file, which is how teams watch servers they depend on.
 *
 * It needs only `contents: read`. It never comments, pushes or publishes.
 */

const exec = promisify(execFile);

function input(name: string, fallback = ""): string {
  return (process.env[`INPUT_${name.toUpperCase()}`] ?? fallback).trim() || fallback;
}

function setOutput(name: string, value: string): void {
  const path = process.env.GITHUB_OUTPUT;
  if (path) appendFileSync(path, `${name}=${value.replace(/[\r\n]+/g, " ")}\n`);
}

function summary(markdown: string): void {
  const path = process.env.GITHUB_STEP_SUMMARY;
  if (path) appendFileSync(path, `${markdown}\n`);
  process.stdout.write(`${markdown}\n`);
}

function annotate(level: "error" | "notice" | "warning", message: string): void {
  const escaped = message.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
  process.stdout.write(`::${level} title=Agent interface::${escaped}\n`);
}

/** Shows a newly saved file in the job summary so it can be copied into the repository from a browser. */
function fileForCopy(content: string, file: string): string[] {
  if (content.length > 400_000) return [];
  const fence = content.includes("```") ? "~~~~" : "```";
  return ["", `<details><summary>Show ${file} to copy into your repository</summary>`, "", `${fence}json`, content.trimEnd(), fence, "", "</details>"];
}

/**
 * Reads the saved file as it was on the base branch. Returns undefined only when the base
 * commit is readable and simply has no saved file; any other failure stops the check, so a
 * breaking change can't pass just because the base couldn't be read.
 */
async function fileAtCommit(cwd: string, sha: string, file: string): Promise<string | undefined> {
  if (!/^[0-9a-f]{7,64}$/i.test(sha)) throw new Error("The pull request's base commit is missing from the event, so there is nothing to compare with.");
  const path = file.replace(/\\/g, "/").replace(/^\.\//, "");
  const hasCommit = async () => exec("git", ["cat-file", "-e", `${sha}^{commit}`], { cwd }).then(() => true, () => false);
  if (!(await hasCommit())) {
    await exec("git", ["fetch", "--no-tags", "--depth=1", "origin", sha], { cwd }).catch(() => undefined);
    if (!(await hasCommit())) {
      throw new Error(`Couldn't read the base branch (${sha.slice(0, 7)}) to compare with. Check out the repository with actions/checkout and fetch-depth: 0.`);
    }
  }
  const exists = await exec("git", ["cat-file", "-e", `${sha}:${path}`], { cwd }).then(() => true, () => false);
  if (!exists) return undefined;
  return (await exec("git", ["show", `${sha}:${path}`], { cwd, maxBuffer: 64 * 1024 * 1024 })).stdout;
}

interface PullRequestPayload {
  pull_request?: { title?: string; body?: string | null; labels?: Array<{ name?: string }>; base?: { sha?: string } };
}

export async function runInterfaceAction(): Promise<void> {
  const cwd = process.env.GITHUB_WORKSPACE ?? process.cwd();
  const eventName = process.env.GITHUB_EVENT_NAME ?? "";
  const payload: PullRequestPayload = process.env.GITHUB_EVENT_PATH ? JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8")) as PullRequestPayload : {};
  if (eventName === "pull_request_target") {
    throw new Error("Run this check on pull_request, not pull_request_target. It starts the pull request's own server code, which must not run with this repository's secrets.");
  }
  const config = await readAgentInterfaceConfig(cwd, input("config", ".semverge.yml"));
  const file = input("file", config.file);
  const failOnInput = input("fail-on", "breaking") as GateFailOn;
  if (!GATE_FAIL_ON.includes(failOnInput)) throw new Error(`fail-on must be one of ${GATE_FAIL_ON.join(", ")}.`);
  const command = input("command") || undefined;
  const url = input("url") || undefined;
  const from = input("from") || undefined;
  const live = await captureInterface(cwd, { ...config, file }, { command, url, from });
  const saved = await readInterfaceFile(resolve(cwd, file), config.ignore);
  // A remote server belongs to someone else, so this repository's own version says nothing about it.
  const remote = url ? true : command || from ? false : Boolean(config.server && "url" in config.server);
  const currentVersion = remote ? undefined : await packageVersion(cwd);

  const pullRequest = eventName === "pull_request" ? payload.pull_request : undefined;

  if (pullRequest) {
    const baseContent = await fileAtCommit(cwd, pullRequest.base?.sha ?? "", file);
    const base = baseContent ? parseInterfaceDocument(baseContent, `${file} on the base branch`, config.ignore) : undefined;
    const result = evaluateInterfaceGate({
      base, saved, live, file, failOn: failOnInput, currentVersion,
      pullRequest: {
        title: pullRequest.title ?? "",
        body: pullRequest.body ?? "",
        labels: (pullRequest.labels ?? []).map((label) => label.name ?? "").filter(Boolean)
      }
    });
    summary(result.markdown);
    setOutput("status", result.status);
    setOutput("required-bump", result.diff.requiredBump);
    setOutput("breaking-changes", String(result.diff.counts.breaking));
    setOutput("headline", interfaceVerdict(result.diff, { currentVersion }).headline);
    for (const problem of result.problems) annotate(result.status === "fail" ? "error" : "warning", problem.replace(/`/g, ""));
    if (result.status === "fail") process.exitCode = 1;
    return;
  }

  if (!saved) {
    // First run: take the picture that later runs compare with.
    await writeInterfaceFile(resolve(cwd, file), live);
    const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
    const counts = `${count(live.tools.length, "tool")}, ${count(live.prompts.length, "prompt")}, ${count(live.resources.length + live.resourceTemplates.length, "resource")}`;
    summary([
      "### Agent interface check",
      "",
      `**Saved what this server shows agents today (${counts}) to \`${file}\`.**`,
      "",
      `Commit \`${file}\` to your repository. Every later run compares the server with it and tells you what changed.`,
      ...fileForCopy(serializeInterface(live), file)
    ].join("\n"));
    setOutput("status", "pass");
    setOutput("required-bump", "none");
    setOutput("breaking-changes", "0");
    setOutput("headline", `Saved what this server shows agents today to ${file}.`);
    setOutput("saved-file-created", "true");
    annotate("notice", `Saved ${file}. Commit it so later runs can compare with it.`);
    return;
  }
  const diff = diffInterfaces(saved, live);
  const consumer = remote;
  const options = { currentVersion, perspective: consumer ? "consumer" as const : "maintainer" as const };
  summary(interfaceReportMarkdown(diff, { ...options, title: consumer ? "Has a server you depend on changed?" : "Agent interface check" }));
  setOutput("status", diff.counts.breaking > 0 && failOnInput !== "never" ? "fail" : "pass");
  setOutput("required-bump", diff.requiredBump);
  setOutput("breaking-changes", String(diff.counts.breaking));
  setOutput("headline", interfaceVerdict(diff, options).headline);
  if (diff.counts.breaking > 0) {
    annotate(failOnInput === "never" ? "warning" : "error", interfaceVerdict(diff, options).headline);
    if (failOnInput !== "never") process.exitCode = 1;
  } else if (failOnInput === "changes" && diff.changes.length > 0) {
    annotate("error", interfaceVerdict(diff, options).headline);
    process.exitCode = 1;
  }
}

runInterfaceAction().catch((error: unknown) => {
  annotate("error", error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
