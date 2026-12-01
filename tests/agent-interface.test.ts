import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { agentInterfaceConfigFromContent, normalizeInterface, parseInterfaceDocument, sameInterface, serializeInterface, splitCommand, type AgentInterfaceSnapshot } from "../src/agent-interface.js";
import { runCli } from "../src/cli.js";
import { validateConfigContent } from "../src/config.js";
import { compareSavedWithCommitted, evaluateInterfaceGate } from "../src/interface-check.js";
import { diffInterfaces } from "../src/interface-diff.js";
import { interfaceReportMarkdown, interfaceReportText } from "../src/interface-report.js";
import { expandHeaders, snapshotServer } from "../src/mcp-probe.js";

const fixtureServer = resolve("tests/fixtures/mcp-interface/server.mjs");

function snapshot(tools: unknown[], extra: Record<string, unknown> = {}): AgentInterfaceSnapshot {
  return normalizeInterface({ tools, ...extra });
}

function captureIo() {
  const out: string[] = [];
  const err: string[] = [];
  return { out, err, io: { stdout: (message: string) => out.push(message), stderr: (message: string) => err.push(message) } };
}

const object = (properties: Record<string, unknown>, required: string[] = []) => ({ type: "object", properties, ...(required.length ? { required } : {}) });

describe("agent interface snapshots", () => {
  it("normalizes key order, drops _meta, and sorts tools so equal interfaces serialize identically", () => {
    const a = snapshot([
      { name: "b", inputSchema: { required: ["x"], properties: { x: { type: "string" } }, type: "object" }, _meta: { trace: 1 } },
      { name: "a", description: "first" }
    ]);
    const b = snapshot([
      { name: "a", description: "first" },
      { name: "b", inputSchema: { type: "object", properties: { x: { type: "string" } }, required: ["x"] } }
    ]);
    expect(serializeInterface(a)).toBe(serializeInterface(b));
    expect(sameInterface(a, b)).toBe(true);
    expect(serializeInterface(a)).not.toContain("_meta");
    expect(a.tools.map((tool) => tool.name)).toEqual(["a", "b"]);
  });

  it("reads saved files, raw tools/list results, and bare tool arrays", () => {
    const tools = [{ name: "search", inputSchema: object({ q: { type: "string" } }) }];
    expect(parseInterfaceDocument(JSON.stringify(tools)).tools[0]?.name).toBe("search");
    expect(parseInterfaceDocument(JSON.stringify({ tools })).tools).toHaveLength(1);
    expect(parseInterfaceDocument(serializeInterface(snapshot(tools))).tools).toHaveLength(1);
    expect(() => parseInterfaceDocument("{\"format\":\"other/v9\"}", "x.json")).toThrow(/other\/v9/);
    expect(() => parseInterfaceDocument("not json", "x.json")).toThrow(/not valid JSON/);
  });

  it("splits server command lines with quotes", () => {
    expect(splitCommand("node \"dist/my server.js\" --stdio")).toEqual({ command: "node", args: ["dist/my server.js", "--stdio"] });
    expect(() => splitCommand("node 'oops")).toThrow(/unclosed/);
  });
});

describe("interface diff", () => {
  it("catches the renames that shipped as minor releases in a real browser MCP server", () => {
    const before = snapshot([
      { name: "take_memory_snapshot", inputSchema: object({ path: { type: "string" } }) },
      { name: "upload_file", inputSchema: object({ uid: { type: "string" }, filePath: { type: "string" } }, ["uid", "filePath"]) }
    ]);
    const after = snapshot([
      { name: "take_heapsnapshot", inputSchema: object({ path: { type: "string" } }) },
      { name: "upload_file", inputSchema: object({ uid: { type: "string" }, filePaths: { type: "array", items: { type: "string" } } }, ["uid", "filePaths"]) }
    ]);
    const diff = diffInterfaces(before, after);
    expect(diff.requiredBump).toBe("major");
    const removed = diff.changes.find((change) => change.code === "tool-removed");
    expect(removed?.subject).toBe("take_memory_snapshot");
    expect(removed?.hint).toContain("take_heapsnapshot");
    const input = diff.changes.find((change) => change.code === "input-removed");
    expect(input?.path).toBe("filePath");
    expect(input?.hint).toContain("filePaths");
    expect(diff.changes.some((change) => change.code === "input-required-added" && change.path === "filePaths")).toBe(true);
    expect(diff.changes.some((change) => change.code === "tool-added" && change.subject === "take_heapsnapshot")).toBe(true);
  });

  it("treats additions as minor and wording as patch", () => {
    const before = snapshot([{ name: "search", description: "Search docs.", inputSchema: object({ q: { type: "string" } }, ["q"]) }]);
    const added = snapshot([
      { name: "search", description: "Search docs.", inputSchema: object({ q: { type: "string" }, limit: { type: "number" } }, ["q"]) },
      { name: "fetch", inputSchema: object({ url: { type: "string" } }, ["url"]) }
    ]);
    expect(diffInterfaces(before, added).requiredBump).toBe("minor");
    expect(diffInterfaces(before, added).counts).toEqual({ breaking: 0, feature: 2, note: 0 });
    const reworded = snapshot([{ name: "search", description: "Search the documentation site.", inputSchema: object({ q: { type: "string" } }, ["q"]) }]);
    const diff = diffInterfaces(before, reworded);
    expect(diff.requiredBump).toBe("patch");
    expect(diff.changes[0]?.code).toBe("tool-description-changed");
    expect(diffInterfaces(before, before).requiredBump).toBe("none");
  });

  it("follows types, choices, nesting, requiredness and safety hints", () => {
    const before = snapshot([{
      name: "export",
      annotations: { readOnlyHint: true },
      inputSchema: object({
        format: { type: "string", enum: ["csv", "json", "xml"] },
        count: { type: "integer" },
        options: object({ gzip: { type: "boolean" }, level: { type: "number" } }),
        tag: { type: "string" }
      }, ["format"]),
      outputSchema: object({ url: { type: "string" }, size: { type: "number" } }, ["url"])
    }]);
    const after = snapshot([{
      name: "export",
      annotations: { readOnlyHint: false },
      inputSchema: object({
        format: { type: "string", enum: ["csv", "json", "parquet"] },
        count: { type: ["number", "null"] },
        options: object({ gzip: { type: "string" }, level: { type: "number" } }, ["level"]),
        tag: { type: "string" }
      }, ["format", "tag"]),
      outputSchema: object({ url: { type: "string" } })
    }]);
    const codes = diffInterfaces(before, after).changes.map((change) => `${change.severity}:${change.code}:${change.path ?? ""}`);
    expect(codes).toEqual(expect.arrayContaining([
      "breaking:input-choice-removed:format",
      "feature:input-choice-added:format",
      "feature:input-type-widened:count",
      "breaking:input-type-changed:options.gzip",
      "breaking:input-now-required:options.level",
      "breaking:input-now-required:tag",
      "breaking:output-removed:size",
      "breaking:output-now-optional:url",
      "breaking:tool-no-longer-read-only:"
    ]));
  });

  it("compares prompts, resources, templates and instructions", () => {
    const before = normalizeInterface({
      instructions: "Call search first.",
      prompts: [{ name: "summarize", arguments: [{ name: "topic" }, { name: "length" }] }, { name: "old_prompt" }],
      resources: [{ uri: "docs://index", mimeType: "text/markdown" }, { uri: "docs://gone" }],
      resourceTemplates: [{ uriTemplate: "docs://{page}" }]
    });
    const after = normalizeInterface({
      instructions: "Call fetch first.",
      prompts: [{ name: "summarize", arguments: [{ name: "topic", required: true }, { name: "tone" }] }],
      resources: [{ uri: "docs://index", mimeType: "application/json" }, { uri: "docs://new" }],
      resourceTemplates: [{ uriTemplate: "docs://{page}" }, { uriTemplate: "docs://{section}/{page}" }]
    });
    const codes = diffInterfaces(before, after).changes.map((change) => change.code);
    expect(codes).toEqual(expect.arrayContaining([
      "prompt-removed", "prompt-argument-now-required", "prompt-argument-removed", "prompt-argument-added",
      "resource-removed", "resource-type-changed", "resource-added", "template-added", "instructions-changed"
    ]));
  });

  it("honors ignored sections", () => {
    const listing = { tools: [{ name: "a" }], resources: [{ uri: "file:///tmp/x" }] };
    expect(normalizeInterface(listing, ["resources"]).resources).toEqual([]);
  });
});

describe("plain-language report", () => {
  const before = snapshot([{ name: "take_memory_snapshot" }, { name: "navigate", inputSchema: object({ url: { type: "string" } }, ["url"]) }]);
  const after = snapshot([{ name: "take_heapsnapshot" }, { name: "navigate", inputSchema: object({ url: { type: "string" } }, ["url"]) }]);

  it("leads with a verdict and the version it needs", () => {
    const text = interfaceReportText(diffInterfaces(before, after), { currentVersion: "1.4.3" });
    const lines = text.split("\n");
    expect(lines[0]).toBe("1 change will break agents that use the current version.");
    expect(text).toContain("Release this as a major version (1.4.3 to 2.0.0)");
    expect(text).toContain("Tool \"take_memory_snapshot\": The tool was removed.");
    expect(text).toContain("It may have been replaced by \"take_heapsnapshot\".");
    expect(text).toContain("Version needed: major (1.4.3 to 2.0.0)");
  });

  it("says plainly when nothing changes, and speaks to people watching a server they use", () => {
    expect(interfaceReportText(diffInterfaces(before, before)).split("\n")[0]).toBe("No changes for agents.");
    const consumer = interfaceReportText(diffInterfaces(before, after), { perspective: "consumer" });
    expect(consumer).toContain("version you saved");
    expect(consumer).toContain("pin the old version");
  });

  it("escapes Markdown that comes from server text", () => {
    const tricky = snapshot([{ name: "a|b<script>`x`" }]);
    const markdown = interfaceReportMarkdown(diffInterfaces(snapshot([]), tricky));
    expect(markdown).toContain("a\\|b\\<script\\>\\`x\\`");
  });
});

describe("pull request gate", () => {
  const base = snapshot([{ name: "search", inputSchema: object({ query: { type: "string" } }, ["query"]) }]);
  const renamed = snapshot([{ name: "search", inputSchema: object({ search_query: { type: "string" } }, ["search_query"]) }]);
  const grown = snapshot([{ name: "search", inputSchema: object({ query: { type: "string" } }, ["query"]) }, { name: "fetch" }]);

  it("fails an undeclared breaking change and explains how to fix it", () => {
    const result = evaluateInterfaceGate({ base, saved: renamed, live: renamed, file: "agent-interface.json", pullRequest: { title: "chore: tidy search params" } });
    expect(result.status).toBe("fail");
    expect(result.declaredBump).toBe("none");
    expect(result.problems[0]).toContain("breaks agents");
    expect(result.markdown).toContain("Why this check failed");
    expect(result.markdown).toContain("It looks like it was renamed to");
  });

  it("passes when the pull request declares the break with ! or the ship:breaking label", () => {
    expect(evaluateInterfaceGate({ base, saved: renamed, live: renamed, file: "f", pullRequest: { title: "feat!: rename search query" } }).status).toBe("pass");
    expect(evaluateInterfaceGate({ base, saved: renamed, live: renamed, file: "f", pullRequest: { title: "rename search query", labels: ["ship:breaking"] } }).status).toBe("pass");
  });

  it("fails when the saved file no longer matches the server, or is missing", () => {
    const stale = evaluateInterfaceGate({ base, saved: base, live: grown, file: "agent-interface.json", pullRequest: { title: "feat: add fetch" } });
    expect(stale.status).toBe("fail");
    expect(stale.problems[0]).toContain("doesn't match what the server shows");
    const missing = evaluateInterfaceGate({ saved: undefined, live: grown, file: "agent-interface.json", pullRequest: { title: "feat: add fetch" } });
    expect(missing.status).toBe("fail");
    expect(missing.markdown).toContain("nothing to compare against yet");
  });

  it("can require new features to be declared, or only report", () => {
    expect(evaluateInterfaceGate({ base, saved: grown, live: grown, file: "f", pullRequest: { title: "fix: add fetch" } }).status).toBe("pass");
    const strict = evaluateInterfaceGate({ base, saved: grown, live: grown, file: "f", failOn: "changes", pullRequest: { title: "fix: add fetch" } });
    expect(strict.status).toBe("fail");
    expect(strict.problems[0]).toContain("feat:");
    expect(evaluateInterfaceGate({ base, saved: renamed, live: renamed, file: "f", failOn: "never", pullRequest: { title: "chore: x" } }).status).toBe("pass");
  });
});

describe("configuration", () => {
  it("reads a local or remote server and validates mistakes", () => {
    const local = agentInterfaceConfigFromContent("agentInterface:\n  server:\n    command: node dist/index.js\n    args: [--stdio]\n");
    expect(local.server).toEqual({ command: "node", args: ["dist/index.js", "--stdio"], cwd: undefined, timeoutMs: undefined });
    expect(local.file).toBe("agent-interface.json");
    const remote = agentInterfaceConfigFromContent("agentInterface:\n  file: interfaces/docs.json\n  server:\n    url: https://example.com/mcp\n    headers:\n      Authorization: Bearer ${DOCS_TOKEN}\n");
    expect(remote.server).toEqual({ url: "https://example.com/mcp", headers: { Authorization: "Bearer ${DOCS_TOKEN}" }, timeoutMs: undefined });
    const issues = validateConfigContent("agentInterface:\n  server:\n    command: node x.js\n    url: ftp://nope\n  ignore: [everything]\n");
    expect(issues.map((issue) => issue.path)).toEqual(expect.arrayContaining(["agentInterface.server", "agentInterface.server.url", "agentInterface.ignore"]));
    expect(() => agentInterfaceConfigFromContent("agentInterface:\n  server: {}\n")).toThrow(/command .* or url/);
  });

  it("fills header secrets from the environment and refuses missing ones", () => {
    expect(expandHeaders({ Authorization: "Bearer ${TOKEN}" }, { TOKEN: "abc" })).toEqual({ Authorization: "Bearer abc" });
    expect(() => expandHeaders({ Authorization: "Bearer ${MISSING_TOKEN}" }, {})).toThrow(/MISSING_TOKEN/);
  });
});

describe("reading a real server", () => {
  afterEach(() => {
    delete process.env.FIXTURE_VARIANT;
  });

  it("lists every page of tools, prompts and resources over stdio, ignoring stray output and answering pings", async () => {
    const result = await snapshotServer({ command: process.execPath, args: [fixtureServer] }, process.cwd());
    expect(result.server).toEqual({ name: "fixture-browser" });
    expect(result.instructions).toBe("Use navigate first.");
    expect(result.tools.map((tool) => tool.name)).toEqual(["navigate", "take_memory_snapshot", "upload_file"]);
    expect(result.prompts[0]?.name).toBe("debug_page");
    expect(result.resources[0]?.uri).toBe("browser://console");
    expect(result.resourceTemplates).toEqual([]);
  });

  it("explains in plain words when a server cannot start", async () => {
    await expect(snapshotServer({ command: "semverge-no-such-binary", args: [] }, process.cwd())).rejects.toThrow(/Could not start the server|stopped before answering/);
    await expect(snapshotServer({ command: process.execPath, args: ["-e", "process.stderr.write('missing API key'); process.exit(3)"] }, process.cwd())).rejects.toThrow(/missing API key/);
  });

  describe("over Streamable HTTP", () => {
    let server: Server;
    let url: string;
    const seen: Array<{ method?: string; session?: string; auth?: string }> = [];

    beforeAll(async () => {
      server = createServer((request, response) => {
        let body = "";
        request.on("data", (chunk) => body += chunk);
        request.on("end", () => {
          if (request.method === "DELETE") {
            response.writeHead(204).end();
            return;
          }
          const message = JSON.parse(body) as { id?: number; method: string };
          seen.push({ method: message.method, session: request.headers["mcp-session-id"] as string | undefined, auth: request.headers.authorization });
          if (message.id === undefined) {
            response.writeHead(202).end();
            return;
          }
          if (message.method === "initialize") {
            response.writeHead(200, { "content-type": "application/json", "mcp-session-id": "session-1" });
            response.end(JSON.stringify({ jsonrpc: "2.0", id: message.id, result: { protocolVersion: "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "remote-docs", version: "3.0.0" } } }));
            return;
          }
          response.writeHead(200, { "content-type": "text/event-stream" });
          response.write(": keep-alive\n\n");
          response.end(`event: message\ndata: ${JSON.stringify({ jsonrpc: "2.0", id: message.id, result: { tools: [{ name: "search_docs", inputSchema: object({ query: { type: "string" } }, ["query"]) }] } })}\n\n`);
        });
      });
      await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
      url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/mcp`;
    });

    afterAll(async () => {
      await new Promise<void>((done) => server.close(() => done()));
    });

    it("handles JSON and event-stream answers, sessions and header secrets", async () => {
      process.env.SEMVERGE_TEST_TOKEN = "secret";
      try {
        const result = await snapshotServer({ url, headers: { Authorization: "Bearer ${SEMVERGE_TEST_TOKEN}" } }, process.cwd());
        expect(result.tools.map((tool) => tool.name)).toEqual(["search_docs"]);
        const list = seen.find((entry) => entry.method === "tools/list");
        expect(list?.session).toBe("session-1");
        expect(list?.auth).toBe("Bearer secret");
      } finally {
        delete process.env.SEMVERGE_TEST_TOKEN;
      }
    });

    it("doesn't use this repository's own version for someone else's server", async () => {
      const directory = mkdtempSync(join(tmpdir(), "semverge-interface-watch-"));
      try {
        writeFileSync(join(directory, "package.json"), JSON.stringify({ name: "my-agent", version: "1.7.0" }));
        const older = snapshot([{ name: "search_docs", inputSchema: object({ query: { type: "string" }, limit: { type: "number" } }, ["query"]) }]);
        writeFileSync(join(directory, "watched.json"), serializeInterface(older));
        const output = captureIo();
        expect(await runCli(["interface", "check", "--url", url, "--file", "watched.json"], directory, output.io)).toBe(1);
        const report = output.out.join("\n");
        expect(report).toContain("Input \"limit\" was removed.");
        expect(report).not.toContain("1.7.0");
      } finally {
        rmSync(directory, { recursive: true, force: true });
      }
    });
  });
});

describe("semverge interface CLI", () => {
  it("saves a snapshot, passes an unchanged check, and fails with a plain report when the server breaks agents", async () => {
    const directory = mkdtempSync(join(tmpdir(), "semverge-interface-"));
    try {
      writeFileSync(join(directory, "package.json"), JSON.stringify({ name: "browser-mcp", version: "1.7.0" }));
      writeFileSync(join(directory, ".semverge.yml"), `agentInterface:\n  server:\n    command: node\n    args: [${JSON.stringify(fixtureServer)}]\n`);

      const saved = captureIo();
      expect(await runCli(["interface", "snapshot"], directory, saved.io)).toBe(0);
      expect(saved.out.join("\n")).toContain("Saved what agents see from fixture-browser to agent-interface.json: 3 tools, 1 prompt, 1 resource.");
      const file = JSON.parse(readFileSync(join(directory, "agent-interface.json"), "utf8")) as { format: string; tools: unknown[] };
      expect(file.format).toBe("semverge.agent-interface/v1");

      const unchanged = captureIo();
      expect(await runCli(["interface", "check"], directory, unchanged.io)).toBe(0);
      expect(unchanged.out[0]?.split("\n")[0]).toBe("No changes for agents.");

      process.env.FIXTURE_VARIANT = "v2";
      const broken = captureIo();
      expect(await runCli(["interface", "check"], directory, broken.io)).toBe(1);
      const report = broken.out.join("\n");
      expect(report.split("\n")[0]).toBe("4 changes will break agents that use the current version.");
      expect(report).toContain("1.7.0 to 2.0.0");
      expect(report).toContain("renamed to \"filePaths\"");
      expect(report).toContain("Prompt \"debug_page\": Argument \"symptom\" is now required.");

      const json = captureIo();
      expect(await runCli(["interface", "check", "--json"], directory, json.io)).toBe(1);
      const parsed = JSON.parse(json.out.join("\n")) as { requiredBump: string; suggestedVersion: string; counts: { breaking: number } };
      expect(parsed).toMatchObject({ requiredBump: "major", suggestedVersion: "2.0.0", counts: { breaking: 4 } });

      const updated = captureIo();
      expect(await runCli(["interface", "snapshot", "--file", "next.json"], directory, updated.io)).toBe(0);
      const diff = captureIo();
      expect(await runCli(["interface", "diff", "agent-interface.json", "next.json", "--markdown"], directory, diff.io)).toBe(1);
      expect(diff.out.join("\n")).toContain("#### Will break existing agents (4)");
    } finally {
      delete process.env.FIXTURE_VARIANT;
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("tells people what to do when nothing is configured", async () => {
    const directory = mkdtempSync(join(tmpdir(), "semverge-interface-"));
    try {
      const output = captureIo();
      expect(await runCli(["interface", "snapshot"], directory, output.io)).toBe(1);
      expect(output.err.join("\n")).toContain("doesn't know how to reach your MCP server");
      const check = captureIo();
      expect(await runCli(["interface", "check", "--json"], directory, check.io)).toBe(1);
      expect(JSON.parse(check.out.join("\n"))).toMatchObject({ status: "error", command: "interface" });
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});

describe("comparing with the committed file (used by the MCP tool)", () => {
  it("explains what changed since the last commit without starting a server", async () => {
    const directory = mkdtempSync(join(tmpdir(), "semverge-interface-git-"));
    try {
      const git = (...args: string[]) => execFileSync("git", args, { cwd: directory, stdio: "pipe" });
      git("init", "-q");
      git("config", "user.email", "test@example.com");
      git("config", "user.name", "Test");
      const config = { file: "agent-interface.json", ignore: [] };
      expect(await compareSavedWithCommitted(directory, config)).toEqual({});

      const before = snapshot([{ name: "search", inputSchema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] } }]);
      writeFileSync(join(directory, "agent-interface.json"), serializeInterface(before));
      expect((await compareSavedWithCommitted(directory, config)).committed).toBeUndefined();

      git("add", "agent-interface.json");
      git("commit", "-q", "-m", "save interface");
      const after = snapshot([{ name: "search", inputSchema: { type: "object", properties: { search_query: { type: "string" } }, required: ["search_query"] } }]);
      writeFileSync(join(directory, "agent-interface.json"), serializeInterface(after));
      const result = await compareSavedWithCommitted(directory, config);
      expect(result.diff?.requiredBump).toBe("major");
      expect(interfaceReportText(result.diff!).split("\n")[0]).toBe("2 changes will break agents that use the current version.");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});

describe("schemas that use references", () => {
  it("follows $defs references, as Pydantic and FastMCP servers write them", () => {
    const withRef = (itemProperties: Record<string, unknown>, required: string[]) => snapshot([{
      name: "create_order",
      inputSchema: {
        type: "object",
        $defs: { Item: { type: "object", properties: itemProperties, required } },
        properties: { items: { type: "array", items: { $ref: "#/$defs/Item" } } },
        required: ["items"]
      }
    }]);
    const before = withRef({ sku: { type: "string" }, quantity: { type: "integer" } }, ["sku"]);
    const after = withRef({ sku: { type: "string" }, quantity: { type: "integer" }, warehouse: { type: "string" } }, ["sku", "warehouse"]);
    const diff = diffInterfaces(before, after);
    expect(diff.requiredBump).toBe("major");
    expect(diff.changes.map((change) => [change.code, change.path])).toContainEqual(["input-required-added", "items[].warehouse"]);
  });
});
