import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { normalizeInterface, type AgentInterfaceSnapshot, type InterfaceSection, type RawInterfaceListing, type ServerTarget, type StdioServerTarget, type HttpServerTarget } from "./agent-interface.js";
import { semvergeVersion } from "./version.js";

/**
 * A minimal, read-only MCP client. It performs the initialize handshake and
 * calls only list methods (tools/list, resources/list, resources/templates/list,
 * prompts/list). It never calls a tool, reads a resource or fetches a prompt.
 */

export const PROBE_PROTOCOL_VERSION = "2025-06-18";
const DEFAULT_TIMEOUT_MS = 30000;
const MAX_PAGES = 100;

interface JsonRpcMessage {
  jsonrpc?: string;
  id?: number | string | null;
  method?: string;
  params?: unknown;
  result?: unknown;
  error?: { code?: number; message?: string };
}

interface Session {
  request(method: string, params?: Record<string, unknown>): Promise<unknown>;
  notify(method: string, params?: Record<string, unknown>): Promise<void>;
  close(): Promise<void>;
}

export class McpMethodNotFound extends Error {}

function rpcError(method: string, error: NonNullable<JsonRpcMessage["error"]>): Error {
  const message = `The server rejected ${method}: ${error.message ?? "unknown error"}${error.code !== undefined ? ` (code ${error.code})` : ""}`;
  return error.code === -32601 ? new McpMethodNotFound(message) : new Error(message);
}

function isStdio(target: ServerTarget): target is StdioServerTarget {
  return "command" in target;
}

function startStdio(target: StdioServerTarget, cwd: string): Session {
  const timeoutMs = target.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const child = spawn(target.command, target.args, {
    cwd: target.cwd ? resolve(cwd, target.cwd) : cwd,
    env: process.env,
    stdio: ["pipe", "pipe", "pipe"],
    shell: false,
    windowsHide: true
  });
  const pending = new Map<number, { method: string; resolve: (value: unknown) => void; reject: (error: Error) => void; timer: NodeJS.Timeout }>();
  let nextId = 1;
  let buffer = "";
  let stderr = "";
  let ended: Error | undefined;

  const failAll = (error: Error) => {
    ended ??= error;
    for (const [id, entry] of pending) {
      clearTimeout(entry.timer);
      entry.reject(error);
      pending.delete(id);
    }
  };
  const send = (message: JsonRpcMessage) => {
    if (ended) throw ended;
    child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", ...message })}\n`);
  };
  const handle = (message: JsonRpcMessage) => {
    if (message.method && message.id !== undefined && message.id !== null) {
      // A request from the server (for example ping or roots/list). Answer without granting anything.
      if (message.method === "ping") send({ id: message.id, result: {} });
      else if (message.method === "roots/list") send({ id: message.id, result: { roots: [] } });
      else send({ id: message.id, error: { code: -32601, message: "Not supported by the SemVerge interface probe" } });
      return;
    }
    if (typeof message.id !== "number") return;
    const entry = pending.get(message.id);
    if (!entry) return;
    pending.delete(message.id);
    clearTimeout(entry.timer);
    if (message.error) entry.reject(rpcError(entry.method, message.error));
    else entry.resolve(message.result);
  };

  child.stdout.setEncoding("utf8");
  child.stdout.on("data", (chunk: string) => {
    buffer += chunk;
    let index: number;
    while ((index = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, index).trim();
      buffer = buffer.slice(index + 1);
      if (!line.startsWith("{")) continue;
      try {
        handle(JSON.parse(line) as JsonRpcMessage);
      } catch {
        // Servers sometimes log non-protocol text to stdout. Ignore it.
      }
    }
  });
  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (chunk: string) => {
    stderr = (stderr + chunk).slice(-2000);
  });
  child.on("error", (error) => {
    failAll(new Error(`Could not start the server with "${target.command}": ${error.message}`));
  });
  child.on("exit", (code, signal) => {
    const detail = stderr.trim() ? ` Its last output was: ${stderr.trim().split("\n").slice(-3).join(" ")}` : "";
    failAll(new Error(`The server stopped before answering (exit ${code ?? signal}).${detail}`));
  });
  child.stdin.on("error", () => {
    // Reported through the exit handler.
  });

  return {
    request(method, params) {
      return new Promise((resolvePromise, reject) => {
        if (ended) {
          reject(ended);
          return;
        }
        const id = nextId++;
        const timer = setTimeout(() => {
          pending.delete(id);
          reject(new Error(`The server did not answer ${method} within ${Math.round(timeoutMs / 1000)} seconds.`));
        }, timeoutMs);
        pending.set(id, { method, resolve: resolvePromise, reject, timer });
        try {
          send({ id, method, ...(params ? { params } : {}) });
        } catch (error) {
          pending.delete(id);
          clearTimeout(timer);
          reject(error as Error);
        }
      });
    },
    async notify(method, params) {
      send({ method, ...(params ? { params } : {}) });
    },
    async close() {
      ended ??= new Error("closed");
      if (child.pid === undefined || child.exitCode !== null || child.signalCode !== null) return;
      // Wait for the process to exit, so its files and working directory are released
      // (Windows refuses to delete a folder a running process still uses).
      const exited = new Promise<void>((resolveExit) => child.once("exit", () => resolveExit()));
      child.stdin.end();
      child.kill();
      const forced = setTimeout(() => child.kill("SIGKILL"), 2000);
      let giveUp: NodeJS.Timeout | undefined;
      await Promise.race([exited, new Promise<void>((resolveWait) => { giveUp = setTimeout(resolveWait, 5000); })]);
      clearTimeout(forced);
      clearTimeout(giveUp);
    }
  };
}

/** Replaces ${NAME} in header values with environment variables, so secrets stay out of config files. */
export function expandHeaders(headers: Record<string, string>, env: NodeJS.ProcessEnv = process.env): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [name, value] of Object.entries(headers)) {
    result[name] = value.replace(/\$\{([A-Za-z_][A-Za-z0-9_]*)\}/g, (_match, variable: string) => {
      const replacement = env[variable];
      if (replacement === undefined) {
        throw new Error(`Header ${name} needs the environment variable ${variable}, which is not set.`);
      }
      return replacement;
    });
  }
  return result;
}

async function readSseResponse(response: Response, id: number): Promise<JsonRpcMessage | undefined> {
  if (!response.body) return undefined;
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (value) buffer += decoder.decode(value, { stream: true });
      buffer = buffer.replace(/\r\n/g, "\n");
      let index: number;
      while ((index = buffer.indexOf("\n\n")) >= 0) {
        const event = buffer.slice(0, index);
        buffer = buffer.slice(index + 2);
        const data = event.split("\n").filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trimStart()).join("\n");
        if (!data) continue;
        try {
          const parsed = JSON.parse(data) as JsonRpcMessage | JsonRpcMessage[];
          const match = (Array.isArray(parsed) ? parsed : [parsed]).find((message) => message.id === id);
          if (match) return match;
        } catch {
          // Ignore malformed events.
        }
      }
      if (done) return undefined;
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
}

function startHttp(target: HttpServerTarget): Session {
  const timeoutMs = target.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const headers = expandHeaders(target.headers);
  let sessionId: string | undefined;
  let protocolVersion: string | undefined;
  let nextId = 1;

  const post = async (message: JsonRpcMessage): Promise<Response> => {
    const response = await fetch(target.url, {
      method: "POST",
      headers: {
        ...headers,
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        ...(sessionId ? { "mcp-session-id": sessionId } : {}),
        ...(protocolVersion ? { "mcp-protocol-version": protocolVersion } : {})
      },
      body: JSON.stringify({ jsonrpc: "2.0", ...message }),
      signal: AbortSignal.timeout(timeoutMs)
    });
    const returnedSession = response.headers.get("mcp-session-id");
    if (returnedSession) sessionId = returnedSession;
    if (!response.ok && response.status !== 202) {
      await response.body?.cancel().catch(() => undefined);
      const hint = response.status === 401 || response.status === 403 ? " The server needs credentials; add them as headers in agentInterface.server.headers." : "";
      throw new Error(`The server at ${new URL(target.url).host} answered HTTP ${response.status}.${hint}`);
    }
    return response;
  };

  return {
    async request(method, params) {
      const id = nextId++;
      const response = await post({ id, method, ...(params ? { params } : {}) });
      const type = response.headers.get("content-type") ?? "";
      let message: JsonRpcMessage | undefined;
      if (type.includes("text/event-stream")) {
        message = await readSseResponse(response, id);
      } else {
        const body = await response.json() as JsonRpcMessage | JsonRpcMessage[];
        message = (Array.isArray(body) ? body : [body]).find((item) => item.id === id);
      }
      if (!message) throw new Error(`The server sent no answer to ${method}.`);
      if (message.error) throw rpcError(method, message.error);
      if (method === "initialize") {
        const result = message.result as { protocolVersion?: unknown } | undefined;
        if (typeof result?.protocolVersion === "string") protocolVersion = result.protocolVersion;
      }
      return message.result;
    },
    async notify(method, params) {
      const response = await post({ method, ...(params ? { params } : {}) });
      await response.body?.cancel().catch(() => undefined);
    },
    async close() {
      if (!sessionId) return;
      await fetch(target.url, {
        method: "DELETE",
        headers: { ...headers, "mcp-session-id": sessionId },
        signal: AbortSignal.timeout(5000)
      }).catch(() => undefined);
    }
  };
}

async function listAll(session: Session, method: string, key: string): Promise<unknown[]> {
  const items: unknown[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < MAX_PAGES; page++) {
    let result: unknown;
    try {
      result = await session.request(method, cursor ? { cursor } : undefined);
    } catch (error) {
      if (error instanceof McpMethodNotFound) return items;
      throw error;
    }
    const record = (result ?? {}) as Record<string, unknown>;
    const pageItems = record[key];
    if (Array.isArray(pageItems)) items.push(...pageItems);
    cursor = typeof record.nextCursor === "string" && record.nextCursor ? record.nextCursor : undefined;
    if (!cursor) return items;
  }
  throw new Error(`${method} returned more than ${MAX_PAGES} pages. SemVerge stopped reading to avoid an endless loop.`);
}

export async function probeServer(target: ServerTarget, cwd: string): Promise<RawInterfaceListing> {
  const session = isStdio(target) ? startStdio(target, cwd) : startHttp(target);
  try {
    const init = await session.request("initialize", {
      protocolVersion: PROBE_PROTOCOL_VERSION,
      capabilities: {},
      clientInfo: { name: "semverge-interface-probe", version: semvergeVersion() }
    }) as Record<string, unknown> | undefined;
    await session.notify("notifications/initialized");
    const capabilities = (init?.capabilities ?? {}) as Record<string, unknown>;
    const listing: RawInterfaceListing = { serverInfo: init?.serverInfo, instructions: init?.instructions };
    if (capabilities.tools) listing.tools = await listAll(session, "tools/list", "tools");
    if (capabilities.resources) {
      listing.resources = await listAll(session, "resources/list", "resources");
      listing.resourceTemplates = await listAll(session, "resources/templates/list", "resourceTemplates");
    }
    if (capabilities.prompts) listing.prompts = await listAll(session, "prompts/list", "prompts");
    return listing;
  } finally {
    await session.close();
  }
}

export async function snapshotServer(target: ServerTarget, cwd: string, ignore: InterfaceSection[] = []): Promise<AgentInterfaceSnapshot> {
  return normalizeInterface(await probeServer(target, cwd), ignore);
}
