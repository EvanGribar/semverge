import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";
import type { ConfigValidationIssue } from "./config.js";

/**
 * The agent interface is everything an AI agent can see and call on an MCP server:
 * its tools, resources, resource templates, prompts and server instructions.
 * A snapshot is a normalized, deterministic record of that surface that can be
 * committed to a repository and compared across versions.
 */

export const AGENT_INTERFACE_FORMAT = "semverge.agent-interface/v1";
export const DEFAULT_AGENT_INTERFACE_FILE = "agent-interface.json";

export type JsonObject = Record<string, unknown>;

export interface InterfaceTool {
  name: string;
  title?: string;
  description?: string;
  inputSchema?: JsonObject;
  outputSchema?: JsonObject;
  annotations?: JsonObject;
}

export interface InterfaceResource {
  uri: string;
  name?: string;
  title?: string;
  description?: string;
  mimeType?: string;
}

export interface InterfaceResourceTemplate {
  uriTemplate: string;
  name?: string;
  title?: string;
  description?: string;
  mimeType?: string;
}

export interface InterfacePromptArgument {
  name: string;
  description?: string;
  required?: boolean;
}

export interface InterfacePrompt {
  name: string;
  title?: string;
  description?: string;
  arguments?: InterfacePromptArgument[];
}

export interface AgentInterfaceSnapshot {
  format: typeof AGENT_INTERFACE_FORMAT;
  /** Only the server's name is kept. Its version changes every release and is not part of what agents call. */
  server?: { name?: string };
  instructions?: string;
  tools: InterfaceTool[];
  resources: InterfaceResource[];
  resourceTemplates: InterfaceResourceTemplate[];
  prompts: InterfacePrompt[];
}

export type InterfaceSection = "tools" | "resources" | "resourceTemplates" | "prompts" | "instructions";
export const INTERFACE_SECTIONS: InterfaceSection[] = ["tools", "resources", "resourceTemplates", "prompts", "instructions"];

export interface StdioServerTarget {
  command: string;
  args: string[];
  cwd?: string;
  timeoutMs?: number;
}

export interface HttpServerTarget {
  url: string;
  headers: Record<string, string>;
  timeoutMs?: number;
}

export type ServerTarget = StdioServerTarget | HttpServerTarget;

export interface AgentInterfaceConfig {
  file: string;
  server?: ServerTarget;
  ignore: InterfaceSection[];
}

/** Raw lists as an MCP server returns them, before normalization. */
export interface RawInterfaceListing {
  serverInfo?: unknown;
  instructions?: unknown;
  tools?: unknown;
  resources?: unknown;
  resourceTemplates?: unknown;
  prompts?: unknown;
}

function isRecord(value: unknown): value is JsonObject {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function text(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

/** Recursively sorts object keys and drops `_meta`, so equal interfaces serialize identically. */
export function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }
  if (isRecord(value)) {
    const result: JsonObject = {};
    for (const key of Object.keys(value).sort()) {
      if (key === "_meta" || value[key] === undefined) continue;
      result[key] = canonicalize(value[key]);
    }
    return result;
  }
  return value;
}

function compact<T extends JsonObject>(value: T): T {
  for (const key of Object.keys(value)) {
    if (value[key] === undefined) delete value[key];
  }
  return value;
}

function list(value: unknown): JsonObject[] {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

function byKey<T>(items: T[], key: (item: T) => string): T[] {
  const seen = new Map<string, T>();
  for (const item of items) seen.set(key(item), item);
  return [...seen.values()].sort((a, b) => key(a).localeCompare(key(b)));
}

export function normalizeInterface(raw: RawInterfaceListing, ignore: InterfaceSection[] = []): AgentInterfaceSnapshot {
  const skip = new Set(ignore);
  const serverInfo = isRecord(raw.serverInfo) ? raw.serverInfo : undefined;
  const tools = skip.has("tools") ? [] : byKey(list(raw.tools).filter((tool) => text(tool.name)).map((tool) => compact({
    name: String(tool.name),
    title: text(tool.title),
    description: text(tool.description),
    inputSchema: isRecord(tool.inputSchema) ? canonicalize(tool.inputSchema) as JsonObject : undefined,
    outputSchema: isRecord(tool.outputSchema) ? canonicalize(tool.outputSchema) as JsonObject : undefined,
    annotations: isRecord(tool.annotations) ? canonicalize(tool.annotations) as JsonObject : undefined
  }) as InterfaceTool), (tool) => tool.name);
  const resources = skip.has("resources") ? [] : byKey(list(raw.resources).filter((item) => text(item.uri)).map((item) => compact({
    uri: String(item.uri),
    name: text(item.name),
    title: text(item.title),
    description: text(item.description),
    mimeType: text(item.mimeType)
  }) as InterfaceResource), (item) => item.uri);
  const resourceTemplates = skip.has("resourceTemplates") ? [] : byKey(list(raw.resourceTemplates).filter((item) => text(item.uriTemplate)).map((item) => compact({
    uriTemplate: String(item.uriTemplate),
    name: text(item.name),
    title: text(item.title),
    description: text(item.description),
    mimeType: text(item.mimeType)
  }) as InterfaceResourceTemplate), (item) => item.uriTemplate);
  const prompts = skip.has("prompts") ? [] : byKey(list(raw.prompts).filter((item) => text(item.name)).map((item) => {
    const args = list(item.arguments).filter((arg) => text(arg.name)).map((arg) => compact({
      name: String(arg.name),
      description: text(arg.description),
      required: arg.required === true ? true : undefined
    }) as InterfacePromptArgument).sort((a, b) => a.name.localeCompare(b.name));
    return compact({
      name: String(item.name),
      title: text(item.title),
      description: text(item.description),
      arguments: args.length > 0 ? args : undefined
    }) as InterfacePrompt;
  }), (item) => item.name);
  const server = serverInfo ? compact({ name: text(serverInfo.name) }) : undefined;
  return compact({
    format: AGENT_INTERFACE_FORMAT,
    server: server && Object.keys(server).length > 0 ? server : undefined,
    instructions: skip.has("instructions") ? undefined : text(raw.instructions),
    tools,
    resources,
    resourceTemplates,
    prompts
  }) as AgentInterfaceSnapshot;
}

/**
 * Accepts a saved snapshot, a raw `tools/list` result (`{ "tools": [...] }`),
 * or a bare array of tools, so servers that cannot start in CI can still be checked.
 */
export function parseInterfaceDocument(content: string, source = "interface file", ignore: InterfaceSection[] = []): AgentInterfaceSnapshot {
  let value: unknown;
  try {
    value = JSON.parse(content);
  } catch (error) {
    throw new Error(`${source} is not valid JSON: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (Array.isArray(value)) {
    return normalizeInterface({ tools: value }, ignore);
  }
  if (!isRecord(value)) {
    throw new Error(`${source} must contain a JSON object or an array of tools.`);
  }
  if (value.format !== undefined && value.format !== AGENT_INTERFACE_FORMAT) {
    throw new Error(`${source} uses format ${String(value.format)}, but this SemVerge reads ${AGENT_INTERFACE_FORMAT}.`);
  }
  return normalizeInterface({
    serverInfo: value.server ?? value.serverInfo,
    instructions: value.instructions,
    tools: value.tools,
    resources: value.resources,
    resourceTemplates: value.resourceTemplates,
    prompts: value.prompts
  }, ignore);
}

export function serializeInterface(snapshot: AgentInterfaceSnapshot): string {
  return `${JSON.stringify(snapshot, null, 2)}\n`;
}

/** True when two snapshots describe exactly the same thing to agents. */
export function sameInterface(left: AgentInterfaceSnapshot, right: AgentInterfaceSnapshot): boolean {
  return serializeInterface(left) === serializeInterface(right);
}

export async function readInterfaceFile(path: string, ignore: InterfaceSection[] = []): Promise<AgentInterfaceSnapshot | undefined> {
  let content: string;
  try {
    content = await readFile(path, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
  return parseInterfaceDocument(content, path, ignore);
}

export async function writeInterfaceFile(path: string, snapshot: AgentInterfaceSnapshot): Promise<void> {
  await writeFile(path, serializeInterface(snapshot), "utf8");
}

/** Splits a command line like `node dist/server.js --stdio` into a command and arguments. Supports simple quotes. */
export function splitCommand(line: string): { command: string; args: string[] } {
  const parts: string[] = [];
  let current = "";
  let quote: string | undefined;
  let started = false;
  for (const char of line.trim()) {
    if (quote) {
      if (char === quote) quote = undefined;
      else current += char;
    } else if (char === "\"" || char === "'") {
      quote = char;
      started = true;
    } else if (/\s/.test(char)) {
      if (started) parts.push(current);
      current = "";
      started = false;
    } else {
      current += char;
      started = true;
    }
  }
  if (quote) throw new Error(`The server command has an unclosed ${quote} quote.`);
  if (started) parts.push(current);
  const [command, ...args] = parts;
  if (!command) throw new Error("The server command is empty.");
  return { command, args };
}

function stringRecord(value: unknown): Record<string, string> | undefined {
  if (value === undefined) return {};
  if (!isRecord(value) || Object.values(value).some((item) => typeof item !== "string")) return undefined;
  return value as Record<string, string>;
}

export function validateAgentInterfaceSection(raw: Record<string, unknown>, issues: ConfigValidationIssue[]): void {
  const value = raw.agentInterface;
  if (value === undefined) return;
  if (!isRecord(value)) {
    issues.push({ path: "agentInterface", severity: "error", message: "must be an object" });
    return;
  }
  if (value.file !== undefined && (typeof value.file !== "string" || !value.file.trim())) {
    issues.push({ path: "agentInterface.file", severity: "error", message: "must be a non-empty path" });
  }
  if (value.ignore !== undefined && (!Array.isArray(value.ignore) || value.ignore.some((item) => !INTERFACE_SECTIONS.includes(item as InterfaceSection)))) {
    issues.push({ path: "agentInterface.ignore", severity: "error", message: `must list only: ${INTERFACE_SECTIONS.join(", ")}` });
  }
  if (value.server === undefined) return;
  const server = value.server;
  if (!isRecord(server)) {
    issues.push({ path: "agentInterface.server", severity: "error", message: "must be an object with command or url" });
    return;
  }
  const hasCommand = typeof server.command === "string" && server.command.trim().length > 0;
  const hasUrl = typeof server.url === "string" && server.url.trim().length > 0;
  if (hasCommand === hasUrl) {
    issues.push({ path: "agentInterface.server", severity: "error", message: "needs exactly one of command (a local server) or url (a remote server)" });
  }
  if (hasUrl && !/^https?:\/\//i.test(String(server.url))) {
    issues.push({ path: "agentInterface.server.url", severity: "error", message: "must start with http:// or https://" });
  }
  if (server.args !== undefined && (!Array.isArray(server.args) || server.args.some((item) => typeof item !== "string"))) {
    issues.push({ path: "agentInterface.server.args", severity: "error", message: "must be a list of strings" });
  }
  if (server.cwd !== undefined && typeof server.cwd !== "string") {
    issues.push({ path: "agentInterface.server.cwd", severity: "error", message: "must be a string" });
  }
  if (stringRecord(server.headers) === undefined) {
    issues.push({ path: "agentInterface.server.headers", severity: "error", message: "must map header names to strings" });
  }
  if (server.timeoutMs !== undefined && (typeof server.timeoutMs !== "number" || server.timeoutMs < 1000 || server.timeoutMs > 600000)) {
    issues.push({ path: "agentInterface.server.timeoutMs", severity: "error", message: "must be a number from 1000 to 600000" });
  }
}

export function agentInterfaceConfigFromContent(content: string | undefined, fileName = ".semverge.yml"): AgentInterfaceConfig {
  const fallback: AgentInterfaceConfig = { file: DEFAULT_AGENT_INTERFACE_FILE, ignore: [] };
  if (!content?.trim()) return fallback;
  const raw: unknown = fileName.toLowerCase().endsWith(".json") ? JSON.parse(content) : parseYaml(content);
  if (!isRecord(raw)) return fallback;
  const issues: ConfigValidationIssue[] = [];
  validateAgentInterfaceSection(raw, issues);
  const errors = issues.filter((issue) => issue.severity === "error");
  if (errors.length > 0) {
    throw new Error(`${fileName} has an invalid agentInterface section: ${errors.map((issue) => `${issue.path} ${issue.message}`).join("; ")}`);
  }
  const section = raw.agentInterface;
  if (!isRecord(section)) return fallback;
  const config: AgentInterfaceConfig = {
    file: typeof section.file === "string" ? section.file.trim() : DEFAULT_AGENT_INTERFACE_FILE,
    ignore: Array.isArray(section.ignore) ? section.ignore as InterfaceSection[] : []
  };
  const server = section.server;
  if (isRecord(server)) {
    const timeoutMs = typeof server.timeoutMs === "number" ? server.timeoutMs : undefined;
    if (typeof server.url === "string") {
      config.server = { url: server.url.trim(), headers: stringRecord(server.headers) ?? {}, timeoutMs };
    } else if (typeof server.command === "string") {
      const parsed = splitCommand(server.command);
      config.server = {
        command: parsed.command,
        args: [...parsed.args, ...(Array.isArray(server.args) ? server.args as string[] : [])],
        cwd: typeof server.cwd === "string" ? server.cwd : undefined,
        timeoutMs
      };
    }
  }
  return config;
}

export async function readAgentInterfaceConfig(cwd: string, configPath = ".semverge.yml"): Promise<AgentInterfaceConfig> {
  let content: string | undefined;
  try {
    content = await readFile(join(cwd, configPath), "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  return agentInterfaceConfigFromContent(content, configPath);
}
