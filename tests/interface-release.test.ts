import { describe, expect, it } from "vitest";
import { normalizeInterface, serializeInterface } from "../src/agent-interface.js";
import { parseChange } from "../src/changes.js";
import { interfaceReleaseChange, interfaceReleaseChangeSince } from "../src/interface-release.js";
import { buildReleasePlan } from "../src/release.js";

const object = (properties: Record<string, unknown>, required: string[] = []) => ({ type: "object", properties, ...(required.length ? { required } : {}) });

const v1 = normalizeInterface({
  tools: [
    { name: "search", description: "Search the docs.", inputSchema: object({ query: { type: "string" } }, ["query"]) },
    { name: "take_memory_snapshot", inputSchema: object({ path: { type: "string" } }) }
  ]
});
const v2 = normalizeInterface({
  tools: [
    { name: "search", description: "Search the docs.", inputSchema: object({ search_query: { type: "string" } }, ["search_query"]) },
    { name: "take_heapsnapshot", inputSchema: object({ path: { type: "string" } }) }
  ]
});

describe("releases follow what agents see", () => {
  it("makes a release major when agents break, even if the pull request only said feat", () => {
    const interfaceChange = interfaceReleaseChange({ before: v1, after: v2, file: "agent-interface.json", since: "v1.7.0" });
    expect(interfaceChange).toMatchObject({ breaking: true, forcedBump: "major", kind: "breaking" });

    const plan = buildReleasePlan({
      currentVersion: "1.7.0",
      changes: [parseChange({ title: "feat: better search", source: "pull_request", number: 12 }), interfaceChange!],
      date: "2026-12-01"
    });
    expect(plan.version).toBe("2.0.0");
    expect(plan.bump).toBe("major");
    expect(plan.customerNotes).toContain("will break agents, saved prompts and scripts built for v1.7.0");
    expect(plan.customerNotes).toContain("- Tool \"search\": Input \"query\" was removed.");
    expect(plan.customerNotes).toContain("It looks like it was renamed to \"search_query\".");
    expect(plan.migrationGuide).toContain("- Tool \"take_memory_snapshot\": The tool was removed.");
    expect(plan.migrationGuide).toContain("- Tool \"search\": Input \"query\" was removed.");
  });

  it("makes a minor release for additions and leaves an unchanged interface out", () => {
    const v3 = normalizeInterface({ tools: [...v1.tools, { name: "list_pages", inputSchema: object({}) }] });
    const added = interfaceReleaseChange({ before: v1, after: v3, file: "agent-interface.json", since: "v1.7.0" });
    expect(added).toMatchObject({ breaking: false, forcedBump: "minor", kind: "feature" });
    const plan = buildReleasePlan({ currentVersion: "1.7.0", changes: [parseChange({ title: "fix: typo", source: "commit" }), added!], date: "2026-12-01" });
    expect(plan.version).toBe("1.8.0");
    expect(interfaceReleaseChange({ before: v1, after: v1, file: "agent-interface.json", since: "v1.7.0" })).toBeUndefined();
  });

  it("reads the saved file at the last release tag and now, and skips when either is missing", async () => {
    const files: Record<string, string> = { "v1.7.0:agent-interface.json": serializeInterface(v1), "HEAD:agent-interface.json": serializeInterface(v2) };
    const read = async (path: string, ref: string) => files[`${ref}:${path}`] ?? null;
    const config = { file: "./agent-interface.json", ignore: [] };
    const change = await interfaceReleaseChangeSince({ config, previousRef: "v1.7.0", currentRef: "HEAD", read });
    expect(change?.forcedBump).toBe("major");
    expect(change?.title).toBe("Agent interface changes since v1.7.0");
    expect(await interfaceReleaseChangeSince({ config, previousRef: null, currentRef: "HEAD", read })).toBeUndefined();
    expect(await interfaceReleaseChangeSince({ config, previousRef: "v1.6.0", currentRef: "HEAD", read })).toBeUndefined();
    files["v1.5.0:agent-interface.json"] = "not json";
    const warnings: string[] = [];
    expect(await interfaceReleaseChangeSince({ config, previousRef: "v1.5.0", currentRef: "HEAD", read, warn: (message) => warnings.push(message) })).toBeUndefined();
    expect(warnings[0]).toContain("Skipped the agent interface comparison");
    files["HEAD:agent-interface.json"] = "not json";
    await expect(interfaceReleaseChangeSince({ config, previousRef: "v1.7.0", currentRef: "HEAD", read })).rejects.toThrow();
  });
});
