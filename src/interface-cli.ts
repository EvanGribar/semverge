import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parseInterfaceDocument, readAgentInterfaceConfig, readInterfaceFile, writeInterfaceFile, type AgentInterfaceSnapshot } from "./agent-interface.js";
import { captureInterface, packageVersion, type CaptureOptions } from "./interface-check.js";
import { diffInterfaces } from "./interface-diff.js";
import { interfaceReportJson, interfaceReportMarkdown, interfaceReportText } from "./interface-report.js";

export interface InterfaceCliIo {
  stdout(message: string): void;
  stderr(message: string): void;
}

export function interfaceUsage(): string {
  return [
    "Usage: semverge interface <snapshot|check|diff> [options]",
    "",
    "See what your MCP server shows to AI agents, and find out in plain words whether a change will break them.",
    "",
    "Commands:",
    "  snapshot             Save what agents see right now to agent-interface.json (commit this file)",
    "  check                Compare what the server shows now with the saved file",
    "  diff <old> <new>     Compare two saved interface files without starting a server",
    "",
    "Options:",
    "  --command \"<cmd>\"   How to start a local server, for example \"node dist/index.js\"",
    "  --url <address>      Address of a remote server (Streamable HTTP)",
    "  --from <file>        Read a tools/list JSON file instead of starting a server",
    "  --file <path>        Where snapshot writes (default: agentInterface.file or agent-interface.json)",
    "  --against <path>     The saved file check compares with (default: the same file)",
    "  --current <version>  The version you last released, to suggest the next one (default: package.json)",
    "  --config <path>      Read a different configuration file",
    "  --json               Print machine-readable JSON",
    "  --markdown           Print Markdown, for pull requests and job summaries",
    "",
    "Exit codes: 0 nothing breaks agents; 1 something breaks agents, or the command failed."
  ].join("\n");
}

function take(args: string[], name: string): string | undefined {
  const index = args.indexOf(name);
  if (index < 0) return undefined;
  const value = args[index + 1];
  if (!value || value.startsWith("--")) throw new Error(`${name} needs a value.`);
  args.splice(index, 2);
  return value;
}

function flag(args: string[], name: string): boolean {
  const index = args.indexOf(name);
  if (index < 0) return false;
  args.splice(index, 1);
  return true;
}

function counts(snapshot: AgentInterfaceSnapshot): string {
  const parts = [
    `${snapshot.tools.length} tool${snapshot.tools.length === 1 ? "" : "s"}`,
    `${snapshot.prompts.length} prompt${snapshot.prompts.length === 1 ? "" : "s"}`,
    `${snapshot.resources.length + snapshot.resourceTemplates.length} resource${snapshot.resources.length + snapshot.resourceTemplates.length === 1 ? "" : "s"}`
  ];
  return parts.join(", ");
}

export async function runInterfaceCommand(argv: string[], cwd: string, io: InterfaceCliIo): Promise<number> {
  const args = [...argv];
  const subcommand = args.shift();
  if (!subcommand || subcommand === "help" || args.includes("--help")) {
    io.stdout(interfaceUsage());
    return subcommand ? 0 : 1;
  }
  const configPath = take(args, "--config") ?? ".semverge.yml";
  const capture: CaptureOptions = { command: take(args, "--command"), url: take(args, "--url"), from: take(args, "--from") };
  const fileOption = take(args, "--file");
  const against = take(args, "--against");
  const current = take(args, "--current");
  const json = flag(args, "--json");
  const markdown = flag(args, "--markdown");
  const config = await readAgentInterfaceConfig(cwd, configPath);
  // A remote server belongs to someone else, so this repository's own version says nothing about it.
  const remote = capture.url ? true : capture.command || capture.from ? false : Boolean(config.server && "url" in config.server);
  const currentVersion = current ?? (remote ? undefined : await packageVersion(cwd));

  if (subcommand === "snapshot") {
    if (args.length > 0) throw new Error(`Unexpected argument: ${args[0]}`);
    const file = fileOption ?? config.file;
    const previous = await readInterfaceFile(resolve(cwd, file), config.ignore);
    const live = await captureInterface(cwd, config, capture);
    await writeInterfaceFile(resolve(cwd, file), live);
    const diff = previous ? diffInterfaces(previous, live) : undefined;
    if (json) {
      io.stdout(JSON.stringify({ status: "saved", file, tools: live.tools.length, prompts: live.prompts.length, resources: live.resources.length, resourceTemplates: live.resourceTemplates.length, ...(diff ? { sincePrevious: interfaceReportJson(diff, { currentVersion }) } : {}) }, null, 2));
      return 0;
    }
    io.stdout(`Saved what agents see${live.server?.name ? ` from ${live.server.name}` : ""} to ${file}: ${counts(live)}.`);
    if (diff && diff.changes.length > 0) {
      io.stdout(`\nCompared with the version that was saved before:\n\n${interfaceReportText(diff, { currentVersion })}`);
    } else if (!previous) {
      io.stdout("Commit this file. From now on, SemVerge compares every change against it.");
    }
    return 0;
  }

  if (subcommand === "check") {
    if (args.length > 0) throw new Error(`Unexpected argument: ${args[0]}`);
    const file = against ?? fileOption ?? config.file;
    const saved = await readInterfaceFile(resolve(cwd, file), config.ignore);
    if (!saved) {
      throw new Error(`There is no saved ${file} to compare with. Run \`semverge interface snapshot\` first and commit the file.`);
    }
    const live = await captureInterface(cwd, config, capture);
    const diff = diffInterfaces(saved, live);
    const perspective = remote ? "consumer" : "maintainer";
    const options = { currentVersion, perspective } as const;
    io.stdout(json ? JSON.stringify(interfaceReportJson(diff, options), null, 2) : markdown ? interfaceReportMarkdown(diff, options) : interfaceReportText(diff, options));
    return diff.counts.breaking > 0 ? 1 : 0;
  }

  if (subcommand === "diff") {
    const [beforePath, afterPath, extra] = args;
    if (!beforePath || !afterPath || extra) throw new Error("diff needs exactly two files: semverge interface diff <old.json> <new.json>");
    const before = parseInterfaceDocument(await readFile(resolve(cwd, beforePath), "utf8"), beforePath, config.ignore);
    const after = parseInterfaceDocument(await readFile(resolve(cwd, afterPath), "utf8"), afterPath, config.ignore);
    const diff = diffInterfaces(before, after);
    io.stdout(json ? JSON.stringify(interfaceReportJson(diff, { currentVersion }), null, 2) : markdown ? interfaceReportMarkdown(diff, { currentVersion }) : interfaceReportText(diff, { currentVersion }));
    return diff.counts.breaking > 0 ? 1 : 0;
  }

  throw new Error(`Unknown interface command: ${subcommand}\n\n${interfaceUsage()}`);
}
