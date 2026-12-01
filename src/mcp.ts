import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";
import { analyzeLocalRepository, checkLocalReadiness, explainLocalRelease, inspectLocalRelease, localPlan, summarizeLocalPlan } from "./release-operations.js";
import { semvergeVersion } from "./version.js";
import { readAgentInterfaceConfig } from "./agent-interface.js";
import { compareSavedWithCommitted, packageVersion } from "./interface-check.js";
import { interfaceReportJson, interfaceReportText } from "./interface-report.js";

const config = ".semverge.yml";
const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const empty = z.object({}).strict();
const titleInput = z.object({
  title: z.string().trim().min(1).max(1024).describe("One proposed change title, ideally a conventional commit such as \"feat: add delivery dashboard\".")
}).strict();
const transactionInput = z.object({
  id: z.string().regex(/^release_[A-Za-z0-9-]{1,100}$/).describe("A SemVerge release transaction ID, such as release_01J...")
}).strict();

export const LOCAL_MCP_INSTRUCTIONS = [
  "SemVerge plans and checks releases for the one local checkout this server was started with. Every tool is read-only and deterministic.",
  "Start with analyze_repository to see version sources and configuration issues. Then pass one proposed change title to plan_release, explain_release, or check_readiness.",
  "check_readiness status \"blocked\" means a local policy blocker was confirmed. \"unverified\" means no blocker was found, but hosted CI, the source commit, and artifact provenance were not assessed, so publication is never authorized from here.",
  "Configured readiness commands are never run. Report unavailableEvidence and notAssessed to the person instead of treating them as passed.",
  "inspect_release reads a recorded local transaction; it does not verify publication or resume a release.",
  "check_agent_interface compares the saved agent-interface.json in the checkout with the last committed version and explains in plain words which changes will break agents. It starts no server: refresh the file first with semverge interface snapshot. Use it before opening a pull request that changes an MCP server; pass its plain-language headline to the person."
].join("\n");

function result(data: Record<string, unknown>, isError = false) {
  return { structuredContent: data, content: [{ type: "text" as const, text: JSON.stringify(data) }], isError };
}

async function read(operation: () => Promise<Record<string, unknown>>) {
  try {
    return result(await operation());
  } catch {
    return result({ status: "unavailable", reason: "Local release evidence could not be read. Run semverge doctor in the configured checkout." }, true);
  }
}

export function startLocalMcp(cwd: string) {
  serveStdio(() => {
    const server = new McpServer({ name: "semverge", version: semvergeVersion() }, { instructions: LOCAL_MCP_INSTRUCTIONS });
    server.registerTool("analyze_repository", {
      title: "Analyze repository",
      description: "Inspect the configured local checkout for version sources, release configuration issues, and workflow setup.",
      inputSchema: empty, annotations
    }, () => read(() => analyzeLocalRepository(cwd, config)));
    server.registerTool("plan_release", {
      title: "Plan release",
      description: "Preview a version decision for one explicit change title against the local checkout. This does not infer change history or verify evidence.",
      inputSchema: titleInput, annotations
    }, ({ title }) => read(async () => summarizeLocalPlan(await localPlan(cwd, config, title))));
    server.registerTool("explain_release", {
      title: "Explain release",
      description: "Explain the version decision, local readiness, merge path, and recovery steps for one explicit change title. Returns the plan summary plus a plain-text explanation.",
      inputSchema: titleInput, annotations
    }, ({ title }) => read(() => explainLocalRelease(cwd, config, title)));
    server.registerTool("check_readiness", {
      title: "Check readiness",
      description: "Identify blockers from local checkout policy and report unavailable evidence. Does not run checks, verify hosting, or authorize publication.",
      inputSchema: titleInput, annotations
    }, ({ title }) => read(() => checkLocalReadiness(cwd, config, title)));
    server.registerTool("inspect_release", {
      title: "Inspect release",
      description: "Inspect recorded local release transaction state by ID. Does not verify publication or resume the transaction.",
      inputSchema: transactionInput, annotations
    }, ({ id }) => read(() => inspectLocalRelease(cwd, id)));
    server.registerTool("check_agent_interface", {
      title: "Check agent interface",
      description: "Compare the saved agent-interface.json in the checkout with the last committed version, and report in plain words which changes will break agents and the version bump needed. Starts no server and runs no configured command; run semverge interface snapshot first to refresh the file. Writes nothing.",
      inputSchema: empty, annotations
    }, () => readInterface(cwd));
    return server;
  });
}

async function readInterface(cwd: string) {
  try {
    const settings = await readAgentInterfaceConfig(cwd, config);
    const { saved, committed, diff } = await compareSavedWithCommitted(cwd, settings);
    if (!saved) {
      return result({ status: "no_saved_interface", reason: `There is no saved ${settings.file} yet. Run semverge interface snapshot and commit the file.` });
    }
    if (!committed || !diff) {
      return result({ status: "not_committed", reason: `${settings.file} has not been committed yet, so there is nothing to compare it with. Commit it to start tracking changes.`, tools: saved.tools.length, prompts: saved.prompts.length });
    }
    const currentVersion = await packageVersion(cwd);
    return result({ status: diff.counts.breaking > 0 ? "breaking" : diff.changes.length > 0 ? "changed" : "unchanged", ...interfaceReportJson(diff, { currentVersion }), text: interfaceReportText(diff, { currentVersion }) });
  } catch (error) {
    return result({ status: "unavailable", reason: error instanceof Error ? error.message : String(error) }, true);
  }
}
