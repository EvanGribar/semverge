import { parseInterfaceDocument, type AgentInterfaceConfig, type AgentInterfaceSnapshot } from "./agent-interface.js";
import { diffInterfaces, type InterfaceDiff } from "./interface-diff.js";
import { changeSentence } from "./interface-report.js";
import type { ReleaseChange, ReleaseKind } from "./types.js";

/**
 * Turns what changed for agents since the last release into a release change, so the
 * version number and release notes follow what the tool actually shows agents, whatever
 * the pull request titles said.
 */

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

function summary(diff: InterfaceDiff, since: string): string {
  if (diff.counts.breaking > 0) {
    return `${plural(diff.counts.breaking, "change")} to what agents see will break agents, saved prompts and scripts built for ${since}.`;
  }
  if (diff.counts.feature > 0) {
    return `Agents can use ${plural(diff.counts.feature, "new thing")}. Everything that worked with ${since} keeps working.`;
  }
  return `The wording agents read changed in ${plural(diff.counts.note, "place")}. Models choose tools by this wording, so check that agents still behave as expected.`;
}

function kindFor(diff: InterfaceDiff): ReleaseKind {
  if (diff.counts.breaking > 0) return "breaking";
  if (diff.counts.feature > 0) return "feature";
  return "other";
}

/**
 * The release change for an interface diff, or undefined when there is nothing to compare
 * (no saved file now, or none at the last release) or nothing changed.
 */
export function interfaceReleaseChange(input: {
  before?: AgentInterfaceSnapshot;
  after?: AgentInterfaceSnapshot;
  file: string;
  /** How to name the last release in sentences, such as "v1.7.0". */
  since: string;
}): ReleaseChange | undefined {
  if (!input.before || !input.after) return undefined;
  const diff = diffInterfaces(input.before, input.after);
  if (diff.changes.length === 0 || diff.requiredBump === "none") return undefined;
  const outcome = summary(diff, input.since);
  const breaking = diff.changes.filter((change) => change.severity === "breaking");
  const items = diff.changes.map((change) => `- ${changeSentence(change)}`).join("\n");
  return {
    title: `Agent interface changes since ${input.since}`,
    description: outcome,
    source: "commit",
    labels: [],
    files: [input.file],
    kind: kindFor(diff),
    breaking: breaking.length > 0,
    skipped: false,
    forcedBump: diff.requiredBump,
    customerSummary: outcome,
    customerCommunication: {
      headline: `Changes for agents since ${input.since}`,
      outcome,
      detail: items,
      impact: breaking.length > 0 ? "changed" : diff.counts.feature > 0 ? "new" : "improved"
    },
    // One list item per break (the renderer adds the first "- "), so "Action required" and the
    // migration guide list exactly what to fix.
    ...(breaking.length > 0 ? { migration: breaking.map((change) => changeSentence(change)).join("\n- ") } : {}),
    readiness: []
  };
}

/**
 * Reads the saved interface file at the last release and now, and returns the release change.
 * `read` returns a file's content at a ref, or null when it does not exist there. An unreadable
 * file at the last release is skipped with a warning; an unreadable file now fails the release.
 */
export async function interfaceReleaseChangeSince(options: {
  config: AgentInterfaceConfig;
  previousRef: string | null;
  currentRef: string;
  read: (path: string, ref: string) => Promise<string | null>;
  warn?: (message: string) => void;
}): Promise<ReleaseChange | undefined> {
  if (!options.previousRef) return undefined;
  const file = options.config.file.replace(/\\/g, "/").replace(/^\.\//, "");
  const [beforeContent, afterContent] = await Promise.all([options.read(file, options.previousRef), options.read(file, options.currentRef)]);
  if (beforeContent === null || afterContent === null) return undefined;
  let before: AgentInterfaceSnapshot;
  try {
    before = parseInterfaceDocument(beforeContent, `${file} at ${options.previousRef}`, options.config.ignore);
  } catch (error) {
    // A file that was already released can't be fixed any more, so it must not block every later release.
    options.warn?.(`Skipped the agent interface comparison: ${error instanceof Error ? error.message : String(error)}`);
    return undefined;
  }
  return interfaceReleaseChange({
    before,
    after: parseInterfaceDocument(afterContent, file, options.config.ignore),
    file,
    since: options.previousRef
  });
}
