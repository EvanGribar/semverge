import type { InterfaceChange, InterfaceChangeSeverity, InterfaceDiff } from "./interface-diff.js";
import { bumpVersion, isVersion } from "./semver.js";
import type { BumpLevel } from "./types.js";

/**
 * Turns an interface diff into a report a non-developer can act on and a
 * developer can trust: a one-line verdict, what it means, the version it needs,
 * then the changes grouped by how much they matter.
 */

const SECTION_TITLES: Record<InterfaceChangeSeverity, string> = {
  breaking: "Will break existing agents",
  feature: "New for agents",
  note: "Worth a quick look"
};

const BUMP_WORDS: Record<BumpLevel, string> = {
  major: "a major version",
  minor: "a minor version",
  patch: "a patch version",
  none: "no new version"
};

export interface InterfaceReportOptions {
  /** The version currently released, used to suggest the next one. */
  currentVersion?: string;
  /** Overrides the headline, for example when comparing a live third-party server. */
  perspective?: "maintainer" | "consumer";
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

function subjectLabel(change: InterfaceChange): string {
  switch (change.kind) {
    case "tool": return `Tool "${change.subject}"`;
    case "prompt": return `Prompt "${change.subject}"`;
    case "resource": return `Resource ${change.subject}`;
    case "resource template": return `Resource pattern ${change.subject}`;
    default: return "Server";
  }
}

export function changeSentence(change: InterfaceChange): string {
  return [`${subjectLabel(change)}: ${change.what}`, change.impact, change.hint].filter(Boolean).join(" ");
}

export function suggestedVersion(diff: InterfaceDiff, currentVersion?: string): string | undefined {
  if (!currentVersion || !isVersion(currentVersion) || diff.requiredBump === "none") return undefined;
  return bumpVersion(currentVersion, diff.requiredBump);
}

export function interfaceVerdict(diff: InterfaceDiff, options: InterfaceReportOptions = {}): { headline: string; meaning: string } {
  const next = suggestedVersion(diff, options.currentVersion);
  const versionPart = next ? ` (${options.currentVersion} to ${next})` : "";
  const consumer = options.perspective === "consumer";
  if (diff.changes.length === 0) {
    return {
      headline: "No changes for agents.",
      meaning: consumer
        ? "The server still matches the version you saved, so agents that work with it today keep working."
        : "Anything that worked with the saved version keeps working. No new version is needed for agents."
    };
  }
  if (diff.counts.breaking > 0) {
    return {
      headline: `${plural(diff.counts.breaking, "change")} will break agents that use the ${consumer ? "version you saved" : "current version"}.`,
      meaning: consumer
        ? "Agents, saved prompts or scripts that rely on this server may fail or quietly give wrong results. Update them before relying on it, or pin the old version."
        : `Agents, saved prompts or scripts written for the old version may fail or quietly give wrong results. Release this as ${BUMP_WORDS.major}${versionPart} and tell people what to change, or keep the old names working for one more release.`
    };
  }
  if (diff.counts.feature > 0) {
    return {
      headline: `Safe for existing agents. ${plural(diff.counts.feature, "new thing")} agents can use.`,
      meaning: consumer
        ? "Nothing you rely on changed."
        : `Everything that worked before keeps working. Release this as ${BUMP_WORDS.minor}${versionPart}.`
    };
  }
  return {
    headline: `Safe for existing agents, with ${plural(diff.counts.note, "wording change")} worth a quick look.`,
    meaning: consumer
      ? "Models read this wording to decide what to do, so behavior can shift slightly."
      : `Models read this wording to decide what to do, so check it reads right. ${BUMP_WORDS.patch[0]!.toUpperCase()}${BUMP_WORDS.patch.slice(1)}${versionPart} is enough.`
  };
}

export function interfaceReportText(diff: InterfaceDiff, options: InterfaceReportOptions = {}): string {
  const { headline, meaning } = interfaceVerdict(diff, options);
  const lines = [headline, "", meaning];
  for (const severity of ["breaking", "feature", "note"] as const) {
    const items = diff.changes.filter((change) => change.severity === severity);
    if (items.length === 0) continue;
    lines.push("", `${SECTION_TITLES[severity]} (${items.length})`);
    for (const change of items) lines.push(`  - ${changeSentence(change)}`);
  }
  if (diff.changes.length > 0) {
    lines.push("", `Version needed: ${diff.requiredBump}${suggestedVersion(diff, options.currentVersion) ? ` (${options.currentVersion} to ${suggestedVersion(diff, options.currentVersion)})` : ""}`);
  }
  return lines.join("\n");
}

function escapeMarkdown(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/([`*_[\]<>|])/g, "\\$1");
}

export function interfaceReportMarkdown(diff: InterfaceDiff, options: InterfaceReportOptions & { title?: string } = {}): string {
  const { headline, meaning } = interfaceVerdict(diff, options);
  const lines = [`### ${escapeMarkdown(options.title ?? "Agent interface check")}`, "", `**${escapeMarkdown(headline)}**`, "", escapeMarkdown(meaning)];
  for (const severity of ["breaking", "feature", "note"] as const) {
    const items = diff.changes.filter((change) => change.severity === severity);
    if (items.length === 0) continue;
    lines.push("", `#### ${SECTION_TITLES[severity]} (${items.length})`, "");
    for (const change of items) lines.push(`- ${escapeMarkdown(changeSentence(change))}`);
  }
  if (diff.changes.length > 0) {
    const next = suggestedVersion(diff, options.currentVersion);
    lines.push("", `Version needed: **${diff.requiredBump}**${next ? ` (${escapeMarkdown(options.currentVersion ?? "")} to ${escapeMarkdown(next)})` : ""}`);
  }
  return `${lines.join("\n")}\n`;
}

export function interfaceReportJson(diff: InterfaceDiff, options: InterfaceReportOptions = {}): Record<string, unknown> {
  const { headline, meaning } = interfaceVerdict(diff, options);
  return {
    headline,
    meaning,
    requiredBump: diff.requiredBump,
    ...(suggestedVersion(diff, options.currentVersion) ? { currentVersion: options.currentVersion, suggestedVersion: suggestedVersion(diff, options.currentVersion) } : {}),
    counts: diff.counts,
    changes: diff.changes
  };
}
