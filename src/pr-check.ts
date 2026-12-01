import { bumpForChange, declaredChangeTypeSource, parseChange, prereleaseChannelFromLabels, type ChangeTypeSource } from "./changes.js";
import { changeNotesPreview, type ChangeNotesPreview } from "./notes.js";
import { bumpVersion, highestBump, parseVersion } from "./semver.js";
import type { BumpLevel, ReleaseChange, ReleaseKind, SemVergeConfig } from "./types.js";

export interface PullRequestReleaseCheckInput {
  title: string;
  body?: string | null;
  labels?: string[];
  number?: number;
  url?: string;
  /** Version of the latest release tag on the base branch, without the tag prefix. */
  currentVersion?: string | null;
  /** Changes already merged to the base branch since the latest release tag. Omit when they could not be read. */
  pendingChanges?: ReleaseChange[];
  config?: Pick<SemVergeConfig, "release">;
}

export interface PullRequestReleaseCheck {
  status: "pass" | "fail";
  changeType?: ReleaseKind;
  typeSource?: ChangeTypeSource;
  breaking: boolean;
  skipped: boolean;
  /** The bump this pull request causes on its own. */
  bump: BumpLevel;
  /** The bump of the next release once this pull request merges, counting changes already pending on the base branch. */
  releaseBump?: BumpLevel;
  currentVersion?: string;
  nextVersion?: string;
  pendingCounted: boolean;
  notes: ChangeNotesPreview;
  message: string;
}

export const MISSING_CHANGE_TYPE_MESSAGE = "SemVerge cannot tell what kind of change this pull request is, so it cannot plan the version bump. "
  + "Start the title with a conventional type (feat:, fix:, perf:, docs:, chore:, refactor:, test:, ci:, build:; add ! for a breaking change), "
  + "or add one of the labels ship:feature, ship:fix, ship:breaking, ship:internal, ship:docs, ship:skip, "
  + "or set type in a <!-- semverge --> block in the description.";

/**
 * Evaluates what a pull request will do to the next release. Deterministic: it reads only the
 * pull request's own title, body and labels, plus the base branch's latest version and pending changes.
 */
export function evaluatePullRequestReleaseCheck(input: PullRequestReleaseCheckInput): PullRequestReleaseCheck {
  const change = parseChange({
    title: input.title,
    body: input.body ?? "",
    source: "pull_request",
    labels: input.labels ?? [],
    ...(input.number !== undefined ? { number: input.number } : {}),
    ...(input.url ? { url: input.url } : {})
  });
  const typeSource = declaredChangeTypeSource({ title: input.title, body: input.body ?? "", labels: input.labels ?? [] });
  const bump = change.skipped ? "none" : bumpForChange(change);
  const notes = changeNotesPreview(change);
  const base = {
    breaking: change.breaking,
    skipped: change.skipped,
    bump,
    pendingCounted: input.pendingChanges !== undefined,
    notes
  };
  if (!typeSource) {
    return { ...base, status: "fail", message: MISSING_CHANGE_TYPE_MESSAGE };
  }

  const current = input.currentVersion?.trim();
  const releaseChanges = [...(input.pendingChanges ?? []), change].filter((item) => !item.skipped);
  const releaseBump = highestBump(releaseChanges.map((item) => bumpForChange(item)));
  const prerelease = input.config?.release.prerelease ?? prereleaseChannelFromLabels(releaseChanges.flatMap((item) => item.labels), input.config?.release.channels);
  const nextVersion = current && parseVersion(current) && releaseBump !== "none" ? bumpVersion(current, releaseBump, prerelease) : undefined;
  const result: PullRequestReleaseCheck = {
    ...base,
    status: "pass",
    changeType: change.kind,
    typeSource,
    releaseBump,
    message: change.skipped
      ? "This pull request is excluded from release notes and does not change the version."
      : bump === "none"
        ? `This ${change.kind} change does not bump the version on its own.`
        : `This ${change.breaking ? "breaking " : ""}${change.kind} change causes a ${bump} bump.`
  };
  if (current) result.currentVersion = current;
  if (nextVersion) result.nextVersion = nextVersion;
  return result;
}

export function escapeTableCell(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

const SOURCE_LABELS: Record<ChangeTypeSource, string> = {
  title: "conventional title",
  label: "ship: label",
  metadata: "semverge block",
  skip: "skip marker"
};

export function pullRequestReleaseCheckMarkdown(check: PullRequestReleaseCheck, prNumber?: number): string {
  const heading = `### SemVerge release check${prNumber !== undefined ? ` for #${prNumber}` : ""}: ${check.status === "pass" ? "passed" : "failed"}`;
  if (check.status === "fail") {
    return [heading, "", check.message, ""].join("\n");
  }
  const rows: Array<[string, string]> = [
    ["Change type", `${check.skipped ? "skipped" : check.changeType}${check.breaking ? " (breaking)" : ""} from the ${SOURCE_LABELS[check.typeSource!]}`],
    ["Bump from this PR", check.bump]
  ];
  if (check.currentVersion) {
    rows.push(["Next release", check.nextVersion
      ? `${check.currentVersion} → ${check.nextVersion} (${check.releaseBump})${check.pendingCounted ? "" : ", without changes already pending on the base branch"}`
      : `no release yet; ${check.currentVersion} stays current`]);
  }
  const lines = [heading, "", "| | |", "| --- | --- |", ...rows.map(([key, value]) => `| ${key} | ${escapeTableCell(value)} |`), ""];
  if (!check.skipped) {
    lines.push(`**Changelog, ${check.notes.changelogSection}:**`, "", check.notes.changelogLine, "");
    if (check.notes.customerSection) {
      lines.push(`**Customer notes, ${check.notes.customerSection}:**`, "", ...check.notes.customerLines, "");
    } else {
      lines.push("Not included in customer notes.", "");
    }
  }
  return lines.join("\n");
}

/** One-line form for a GitHub annotation, which shows on the pull request's checks. */
export function pullRequestReleaseCheckAnnotation(check: PullRequestReleaseCheck): string {
  if (check.status === "fail") {
    return check.message;
  }
  if (check.skipped) {
    return check.message;
  }
  const next = check.nextVersion && check.currentVersion ? ` Next release: ${check.currentVersion} → ${check.nextVersion}.` : "";
  const notes = ` Changelog (${check.notes.changelogSection}): ${check.notes.changelogLine.replace(/^- /, "")}`;
  return `${check.message}${next}${notes}`;
}
