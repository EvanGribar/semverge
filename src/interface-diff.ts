import type { AgentInterfaceSnapshot, InterfacePrompt, InterfacePromptArgument, InterfaceResource, InterfaceResourceTemplate, InterfaceTool, JsonObject } from "./agent-interface.js";
import { highestBump } from "./semver.js";
import type { BumpLevel } from "./types.js";

/**
 * Classifies every change between two agent interfaces.
 *
 * - breaking: something written for the old version can fail or silently misbehave (major)
 * - feature: something new agents can use; old usage keeps working (minor)
 * - note: wording or metadata that can change how a model chooses or uses a tool (patch)
 */
export type InterfaceChangeSeverity = "breaking" | "feature" | "note";
export type InterfaceSubjectKind = "tool" | "resource" | "resource template" | "prompt" | "server";

export interface InterfaceChange {
  severity: InterfaceChangeSeverity;
  kind: InterfaceSubjectKind;
  /** The tool, prompt or resource the change belongs to. */
  subject: string;
  /** Stable machine-readable change code, such as tool-removed or input-required-added. */
  code: string;
  /** Where in the subject the change is, such as input.filePath. */
  path?: string;
  /** What changed, in plain words. */
  what: string;
  /** What it means for agents and the people who rely on them. */
  impact: string;
  /** A likely explanation, such as a rename, when one is detected. */
  hint?: string;
}

export interface InterfaceDiff {
  changes: InterfaceChange[];
  requiredBump: BumpLevel;
  counts: Record<InterfaceChangeSeverity, number>;
}

const BUMP_FOR: Record<InterfaceChangeSeverity, BumpLevel> = { breaking: "major", feature: "minor", note: "patch" };

type Direction = "input" | "output";

function isRecord(value: unknown): value is JsonObject {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function properties(schema: JsonObject | undefined): Record<string, JsonObject> {
  const value = schema?.properties;
  if (!isRecord(value)) return {};
  const result: Record<string, JsonObject> = {};
  for (const [key, item] of Object.entries(value)) {
    if (isRecord(item)) result[key] = item;
  }
  return result;
}

function requiredSet(schema: JsonObject | undefined): Set<string> {
  const value = schema?.required;
  return new Set(Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []);
}

/** The JSON types a schema accepts, or undefined when the schema does not say. */
export function typeSet(schema: JsonObject | undefined): Set<string> | undefined {
  if (!schema) return undefined;
  const types = new Set<string>();
  const add = (value: unknown) => {
    if (typeof value === "string") types.add(value);
    else if (Array.isArray(value)) value.forEach((item) => typeof item === "string" && types.add(item));
  };
  add(schema.type);
  for (const key of ["anyOf", "oneOf"]) {
    const options = schema[key];
    if (Array.isArray(options)) {
      for (const option of options) {
        if (!isRecord(option)) continue;
        const nested = typeSet(option);
        if (!nested) return undefined;
        nested.forEach((type) => types.add(type));
      }
    }
  }
  return types.size > 0 ? types : undefined;
}

function covers(wide: Set<string>, narrow: Set<string>): boolean {
  for (const type of narrow) {
    if (wide.has(type)) continue;
    if (type === "integer" && wide.has("number")) continue;
    return false;
  }
  return true;
}

function describeTypes(types: Set<string>): string {
  return [...types].sort().join(" or ");
}

function enumValues(schema: JsonObject | undefined): unknown[] | undefined {
  const value = schema?.enum;
  return Array.isArray(value) ? value : undefined;
}

function show(value: unknown): string {
  return typeof value === "string" ? `"${value}"` : JSON.stringify(value);
}

function sameWords(left: string | undefined, right: string | undefined): boolean {
  const clean = (value: string | undefined) => (value ?? "").replace(/\s+/g, " ").trim();
  return clean(left) === clean(right);
}

function tokens(name: string): Set<string> {
  return new Set(name
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((token) => token.length > 3 && token.endsWith("s") ? token.slice(0, -1) : token));
}

function overlap(left: Set<string>, right: Set<string>): number {
  if (left.size === 0 && right.size === 0) return 0;
  let shared = 0;
  for (const item of left) if (right.has(item)) shared++;
  return shared / new Set([...left, ...right]).size;
}

function likelyRename(name: string, candidates: string[], related?: (candidate: string) => number): string | undefined {
  let best: { name: string; score: number } | undefined;
  const own = tokens(name);
  for (const candidate of candidates) {
    const nameScore = overlap(own, tokens(candidate));
    const score = related ? nameScore * 0.5 + related(candidate) * 0.5 : nameScore;
    if (!best || score > best.score) best = { name: candidate, score };
  }
  return best && best.score >= 0.34 ? best.name : undefined;
}

interface Context {
  changes: InterfaceChange[];
  kind: InterfaceSubjectKind;
  subject: string;
  /** The whole schemas being compared, so local references like #/$defs/Item can be followed. */
  roots?: { before: JsonObject; after: JsonObject };
}

/** Follows a local JSON Schema reference such as {"$ref": "#/$defs/Item"} (used by Pydantic and FastMCP). */
function deref(schema: JsonObject | undefined, root: JsonObject | undefined): JsonObject | undefined {
  let current = schema;
  for (let hops = 0; current && root && typeof current.$ref === "string" && hops < 8; hops++) {
    const ref = current.$ref as string;
    if (!ref.startsWith("#/")) return current;
    let target: unknown = root;
    for (const part of ref.slice(2).split("/")) {
      const key = part.replace(/~1/g, "/").replace(/~0/g, "~");
      target = isRecord(target) ? target[key] : undefined;
    }
    if (!isRecord(target)) return current;
    const { $ref: _ref, ...siblings } = current;
    current = { ...target, ...siblings };
  }
  return current;
}

function push(context: Context, change: Omit<InterfaceChange, "kind" | "subject">): void {
  context.changes.push({ kind: context.kind, subject: context.subject, ...change });
}

function fieldLabel(direction: Direction, path: string): string {
  return direction === "input" ? `Input "${path}"` : `Result field "${path}"`;
}

function join(base: string, key: string): string {
  return base ? `${base}.${key}` : key;
}

/** Compares two JSON schemas from the caller's point of view (input) or the reader's point of view (output). */
function compareSchema(context: Context, rawBefore: JsonObject | undefined, rawAfter: JsonObject | undefined, direction: Direction, base: string, depth: number): void {
  const before = deref(rawBefore, context.roots?.before);
  const after = deref(rawAfter, context.roots?.after);
  if (depth > 8 || !before || !after) return;
  const label = base ? fieldLabel(direction, base) : direction === "input" ? "The input" : "The result";

  const beforeTypes = typeSet(before);
  const afterTypes = typeSet(after);
  if (beforeTypes && afterTypes && describeTypes(beforeTypes) !== describeTypes(afterTypes)) {
    const widened = covers(afterTypes, beforeTypes);
    const narrowed = covers(beforeTypes, afterTypes);
    if (direction === "input") {
      push(context, widened
        ? { severity: "feature", code: "input-type-widened", path: base, what: `${label} now also accepts ${describeTypes(afterTypes)} (was ${describeTypes(beforeTypes)}).`, impact: "Existing calls keep working." }
        : { severity: "breaking", code: "input-type-changed", path: base, what: `${label} changed from ${describeTypes(beforeTypes)} to ${describeTypes(afterTypes)}.`, impact: "Calls that send the old kind of value will be rejected or misread." });
    } else {
      push(context, narrowed
        ? { severity: "note", code: "output-type-narrowed", path: base, what: `${label} now only returns ${describeTypes(afterTypes)} (was ${describeTypes(beforeTypes)}).`, impact: "Code reading this value keeps working." }
        : { severity: "breaking", code: "output-type-changed", path: base, what: `${label} changed from ${describeTypes(beforeTypes)} to ${describeTypes(afterTypes)}.`, impact: "Agents and code that read this value may misread it." });
    }
  }

  const beforeEnum = enumValues(before);
  const afterEnum = enumValues(after);
  if (beforeEnum && afterEnum) {
    const removed = beforeEnum.filter((value) => !afterEnum.some((item) => JSON.stringify(item) === JSON.stringify(value)));
    const added = afterEnum.filter((value) => !beforeEnum.some((item) => JSON.stringify(item) === JSON.stringify(value)));
    if (removed.length > 0) {
      push(context, direction === "input"
        ? { severity: "breaking", code: "input-choice-removed", path: base, what: `${label} no longer accepts ${removed.map(show).join(", ")}.`, impact: "Calls that send those values will be rejected." }
        : { severity: "note", code: "output-choice-removed", path: base, what: `${label} no longer returns ${removed.map(show).join(", ")}.`, impact: "Code that handled those values keeps working." });
    }
    if (added.length > 0) {
      push(context, direction === "input"
        ? { severity: "feature", code: "input-choice-added", path: base, what: `${label} now also accepts ${added.map(show).join(", ")}.`, impact: "Existing calls keep working." }
        : { severity: "breaking", code: "output-choice-added", path: base, what: `${label} can now return ${added.map(show).join(", ")}.`, impact: "Code that only expects the old values may not handle the new ones." });
    }
  } else if (beforeEnum && !afterEnum && direction === "output") {
    push(context, { severity: "breaking", code: "output-choices-opened", path: base, what: `${label} is no longer limited to a fixed list of values.`, impact: "Code that only expects the old values may not handle new ones." });
  } else if (!beforeEnum && afterEnum && direction === "input") {
    push(context, { severity: "breaking", code: "input-choices-restricted", path: base, what: `${label} now only accepts ${afterEnum.map(show).join(", ")}.`, impact: "Calls that send any other value will be rejected." });
  }

  if (direction === "input" && before.default !== undefined && JSON.stringify(before.default) !== JSON.stringify(after.default)) {
    push(context, { severity: "note", code: "input-default-changed", path: base, what: `${label} default changed from ${show(before.default)} to ${after.default === undefined ? "no default" : show(after.default)}.`, impact: "Calls that leave this out will behave differently." });
  }

  if (base && !sameWords(before.description as string | undefined, after.description as string | undefined)) {
    push(context, { severity: "note", code: `${direction}-description-changed`, path: base, what: `${label} has a new description.`, impact: "Models read descriptions to decide what to send, so this can change their calls." });
  }

  const beforeProps = properties(before);
  const afterProps = properties(after);
  const beforeRequired = requiredSet(before);
  const afterRequired = requiredSet(after);
  const removedKeys = Object.keys(beforeProps).filter((key) => !(key in afterProps));
  const addedKeys = Object.keys(afterProps).filter((key) => !(key in beforeProps));

  for (const key of removedKeys) {
    const path = join(base, key);
    const rename = likelyRename(key, addedKeys);
    const hint = rename ? `It looks like it was renamed to "${join(base, rename)}".` : undefined;
    if (direction === "input") {
      push(context, {
        severity: "breaking", code: "input-removed", path,
        what: `${fieldLabel("input", path)} was removed.`,
        impact: beforeRequired.has(key)
          ? "Every call written for the old version sends it, so those calls will be rejected or the value will be ignored."
          : "Calls that send it will be rejected, or the value will be silently ignored.",
        ...(hint ? { hint } : {})
      });
    } else {
      push(context, { severity: "breaking", code: "output-removed", path, what: `${fieldLabel("output", path)} was removed.`, impact: "Agents and code that read it will get nothing.", ...(hint ? { hint } : {}) });
    }
  }
  for (const key of addedKeys) {
    const path = join(base, key);
    if (direction === "input") {
      push(context, afterRequired.has(key)
        ? { severity: "breaking", code: "input-required-added", path, what: `New required input "${path}".`, impact: "Calls written for the old version don't send it, so they will be rejected." }
        : { severity: "feature", code: "input-optional-added", path, what: `New optional input "${path}".`, impact: "Existing calls keep working." });
    } else {
      push(context, { severity: "feature", code: "output-added", path, what: `New result field "${path}".`, impact: "Existing readers keep working." });
    }
  }
  for (const key of Object.keys(beforeProps).filter((item) => item in afterProps)) {
    const path = join(base, key);
    const wasRequired = beforeRequired.has(key);
    const isRequired = afterRequired.has(key);
    if (direction === "input" && !wasRequired && isRequired) {
      push(context, { severity: "breaking", code: "input-now-required", path, what: `${fieldLabel("input", path)} is now required.`, impact: "Calls that leave it out will be rejected." });
    } else if (direction === "input" && wasRequired && !isRequired) {
      push(context, { severity: "feature", code: "input-now-optional", path, what: `${fieldLabel("input", path)} is now optional.`, impact: "Existing calls keep working." });
    } else if (direction === "output" && wasRequired && !isRequired) {
      push(context, { severity: "breaking", code: "output-now-optional", path, what: `${fieldLabel("output", path)} may now be missing.`, impact: "Agents and code that expect it will sometimes get nothing." });
    }
    compareSchema(context, beforeProps[key], afterProps[key], direction, path, depth + 1);
  }

  if (isRecord(before.items) && isRecord(after.items)) {
    compareSchema(context, before.items, after.items, direction, `${base || (direction === "input" ? "input" : "result")}[]`, depth + 1);
  }

  if (direction === "input" && before.additionalProperties !== false && after.additionalProperties === false && base === "") {
    push(context, { severity: "note", code: "input-closed", path: base, what: "The tool now rejects inputs it does not recognize.", impact: "Calls that send extra fields will be rejected instead of having them ignored." });
  }
}

function annotation(tool: InterfaceTool, key: string): unknown {
  return tool.annotations?.[key];
}

function compareTool(changes: InterfaceChange[], before: InterfaceTool, after: InterfaceTool): void {
  const inputBefore = before.inputSchema ?? { type: "object" };
  const inputAfter = after.inputSchema ?? { type: "object" };
  const context: Context = { changes, kind: "tool", subject: before.name, roots: { before: inputBefore, after: inputAfter } };
  compareSchema(context, inputBefore, inputAfter, "input", "", 0);
  if (before.outputSchema && !after.outputSchema) {
    push(context, { severity: "breaking", code: "output-schema-removed", what: "The tool no longer promises a structured result.", impact: "Agents and code that read its structured result may get nothing." });
  } else if (!before.outputSchema && after.outputSchema) {
    push(context, { severity: "feature", code: "output-schema-added", what: "The tool now returns a structured result.", impact: "Existing readers keep working." });
  } else if (before.outputSchema && after.outputSchema) {
    compareSchema({ ...context, roots: { before: before.outputSchema, after: after.outputSchema } }, before.outputSchema, after.outputSchema, "output", "", 0);
  }
  if (!sameWords(before.description, after.description)) {
    push(context, { severity: "note", code: "tool-description-changed", what: "The tool has a new description.", impact: "Models choose tools by reading descriptions, so this can change when and how agents use it." });
  }
  if (!sameWords(before.title, after.title)) {
    push(context, { severity: "note", code: "tool-title-changed", what: `The display title changed from ${before.title ? `"${before.title}"` : "none"} to ${after.title ? `"${after.title}"` : "none"}.`, impact: "People see a different name in their app." });
  }
  if (annotation(before, "readOnlyHint") === true && annotation(after, "readOnlyHint") !== true) {
    push(context, { severity: "breaking", code: "tool-no-longer-read-only", what: "The tool is no longer marked read-only.", impact: "It may now change data. Apps and people who allowed it to run automatically should approve it again." });
  }
  if (annotation(before, "destructiveHint") === false && annotation(after, "destructiveHint") !== false) {
    push(context, { severity: "breaking", code: "tool-may-destroy", what: "The tool is no longer marked as safe from deleting or overwriting data.", impact: "Apps and people who allowed it to run automatically should approve it again." });
  }
  if (annotation(before, "openWorldHint") === false && annotation(after, "openWorldHint") === true) {
    push(context, { severity: "note", code: "tool-reaches-outside", what: "The tool now reaches outside services.", impact: "Review whether that fits where agents use it." });
  }
}

function compareArguments(context: Context, before: InterfacePromptArgument[] = [], after: InterfacePromptArgument[] = []): void {
  const old = new Map(before.map((item) => [item.name, item]));
  const next = new Map(after.map((item) => [item.name, item]));
  const added = [...next.keys()].filter((name) => !old.has(name));
  for (const [name, argument] of old) {
    const current = next.get(name);
    if (!current) {
      const rename = likelyRename(name, added);
      push(context, { severity: "breaking", code: "prompt-argument-removed", path: name, what: `Argument "${name}" was removed.`, impact: "Apps that fill it in will fail or have it ignored.", ...(rename ? { hint: `It looks like it was renamed to "${rename}".` } : {}) });
    } else if (!argument.required && current.required) {
      push(context, { severity: "breaking", code: "prompt-argument-now-required", path: name, what: `Argument "${name}" is now required.`, impact: "Apps that leave it out will fail." });
    } else if (argument.required && !current.required) {
      push(context, { severity: "feature", code: "prompt-argument-now-optional", path: name, what: `Argument "${name}" is now optional.`, impact: "Existing use keeps working." });
    }
  }
  for (const name of added) {
    push(context, next.get(name)?.required
      ? { severity: "breaking", code: "prompt-argument-required-added", path: name, what: `New required argument "${name}".`, impact: "Apps that don't fill it in will fail." }
      : { severity: "feature", code: "prompt-argument-added", path: name, what: `New optional argument "${name}".`, impact: "Existing use keeps working." });
  }
}

function comparePrompt(changes: InterfaceChange[], before: InterfacePrompt, after: InterfacePrompt): void {
  const context: Context = { changes, kind: "prompt", subject: before.name };
  compareArguments(context, before.arguments, after.arguments);
  if (!sameWords(before.description, after.description)) {
    push(context, { severity: "note", code: "prompt-description-changed", what: "The prompt has a new description.", impact: "People and agents picking prompts by description may choose differently." });
  }
}

function compareResourceLike(changes: InterfaceChange[], kind: "resource" | "resource template", before: InterfaceResource | InterfaceResourceTemplate, after: InterfaceResource | InterfaceResourceTemplate, subject: string): void {
  const context: Context = { changes, kind, subject };
  if ((before.mimeType ?? "") !== (after.mimeType ?? "")) {
    push(context, { severity: "breaking", code: `${kind === "resource" ? "resource" : "template"}-type-changed`, what: `The content type changed from ${before.mimeType ?? "unspecified"} to ${after.mimeType ?? "unspecified"}.`, impact: "Agents and apps that read it may not understand the new format." });
  }
  if (!sameWords(before.description, after.description) || !sameWords(before.name, after.name) || !sameWords(before.title, after.title)) {
    push(context, { severity: "note", code: `${kind === "resource" ? "resource" : "template"}-wording-changed`, what: "The name or description changed.", impact: "Agents choosing what to read by description may choose differently." });
  }
}

function schemaKeys(tool: InterfaceTool | undefined): Set<string> {
  return new Set(Object.keys(properties(tool?.inputSchema)));
}

export function diffInterfaces(before: AgentInterfaceSnapshot, after: AgentInterfaceSnapshot): InterfaceDiff {
  const changes: InterfaceChange[] = [];

  const oldTools = new Map(before.tools.map((tool) => [tool.name, tool]));
  const newTools = new Map(after.tools.map((tool) => [tool.name, tool]));
  const addedTools = [...newTools.keys()].filter((name) => !oldTools.has(name));
  const removedToolCount = [...oldTools.keys()].filter((name) => !newTools.has(name)).length;
  for (const [name, tool] of oldTools) {
    const current = newTools.get(name);
    if (current) {
      compareTool(changes, tool, current);
      continue;
    }
    const oldKeys = schemaKeys(tool);
    const rename = likelyRename(name, addedTools, (candidate) => overlap(oldKeys, schemaKeys(newTools.get(candidate))));
    const onlyCandidate = !rename && removedToolCount === 1 && addedTools.length === 1 ? addedTools[0] : undefined;
    const hint = rename ? `It looks like it was renamed to "${rename}".` : onlyCandidate ? `It may have been replaced by "${onlyCandidate}".` : undefined;
    changes.push({
      severity: "breaking", kind: "tool", subject: name, code: "tool-removed",
      what: "The tool was removed.",
      impact: "Agents, saved prompts and scripts that call it will get \"tool not found\".",
      ...(hint ? { hint } : {})
    });
  }
  for (const name of addedTools) {
    changes.push({ severity: "feature", kind: "tool", subject: name, code: "tool-added", what: "New tool.", impact: "Agents can start using it. Nothing existing changes." });
  }

  const oldPrompts = new Map(before.prompts.map((prompt) => [prompt.name, prompt]));
  const newPrompts = new Map(after.prompts.map((prompt) => [prompt.name, prompt]));
  const addedPrompts = [...newPrompts.keys()].filter((name) => !oldPrompts.has(name));
  for (const [name, prompt] of oldPrompts) {
    const current = newPrompts.get(name);
    if (current) {
      comparePrompt(changes, prompt, current);
      continue;
    }
    const rename = likelyRename(name, addedPrompts);
    changes.push({ severity: "breaking", kind: "prompt", subject: name, code: "prompt-removed", what: "The prompt was removed.", impact: "Apps and people who use it will find it gone.", ...(rename ? { hint: `It looks like it was renamed to "${rename}".` } : {}) });
  }
  for (const name of addedPrompts) {
    changes.push({ severity: "feature", kind: "prompt", subject: name, code: "prompt-added", what: "New prompt.", impact: "Nothing existing changes." });
  }

  const oldResources = new Map(before.resources.map((item) => [item.uri, item]));
  const newResources = new Map(after.resources.map((item) => [item.uri, item]));
  for (const [uri, resource] of oldResources) {
    const current = newResources.get(uri);
    if (current) compareResourceLike(changes, "resource", resource, current, uri);
    else changes.push({ severity: "breaking", kind: "resource", subject: uri, code: "resource-removed", what: "The resource was removed.", impact: "Agents that read it will get \"not found\"." });
  }
  for (const uri of newResources.keys()) {
    if (!oldResources.has(uri)) changes.push({ severity: "feature", kind: "resource", subject: uri, code: "resource-added", what: "New resource.", impact: "Nothing existing changes." });
  }

  const oldTemplates = new Map(before.resourceTemplates.map((item) => [item.uriTemplate, item]));
  const newTemplates = new Map(after.resourceTemplates.map((item) => [item.uriTemplate, item]));
  for (const [uri, template] of oldTemplates) {
    const current = newTemplates.get(uri);
    if (current) compareResourceLike(changes, "resource template", template, current, uri);
    else changes.push({ severity: "breaking", kind: "resource template", subject: uri, code: "template-removed", what: "The resource address pattern was removed.", impact: "Agents that build addresses with it will get \"not found\"." });
  }
  for (const uri of newTemplates.keys()) {
    if (!oldTemplates.has(uri)) changes.push({ severity: "feature", kind: "resource template", subject: uri, code: "template-added", what: "New resource address pattern.", impact: "Nothing existing changes." });
  }

  if (!sameWords(before.instructions, after.instructions)) {
    changes.push({ severity: "note", kind: "server", subject: after.server?.name ?? before.server?.name ?? "server", code: "instructions-changed", what: "The server's instructions to agents changed.", impact: "Agents follow these instructions, so their behavior with this server can change." });
  }

  const rank: Record<InterfaceChangeSeverity, number> = { breaking: 0, feature: 1, note: 2 };
  changes.sort((a, b) => rank[a.severity] - rank[b.severity] || a.kind.localeCompare(b.kind) || a.subject.localeCompare(b.subject) || (a.path ?? "").localeCompare(b.path ?? ""));
  const counts = { breaking: 0, feature: 0, note: 0 };
  for (const change of changes) counts[change.severity]++;
  return { changes, counts, requiredBump: highestBump(changes.map((change) => BUMP_FOR[change.severity])) };
}
