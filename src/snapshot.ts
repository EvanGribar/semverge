import { bumpVersion, parseVersion, formatVersion } from "./semver.js";

export interface SnapshotVersionInput {
  /** The version the pull request is expected to ship in, such as the release check's next version. */
  baseVersion: string;
  pullRequest: number;
  sha: string;
}

/**
 * A preview version that sorts below the release it previews and names its pull request and commit,
 * for example 1.3.0-pr.42.g1a2b3c4. The `g` prefix keeps the commit identifier valid semver even
 * when the abbreviated SHA is all digits with a leading zero.
 */
export function snapshotVersion(input: SnapshotVersionInput): string {
  const parsed = parseVersion(input.baseVersion.trim());
  if (!parsed) {
    throw new Error(`SemVerge cannot build a preview version from ${input.baseVersion}; it is not valid semver.`);
  }
  if (!Number.isInteger(input.pullRequest) || input.pullRequest <= 0) {
    throw new Error("SemVerge preview builds require a pull request number.");
  }
  const sha = input.sha.trim().toLowerCase();
  if (!/^[0-9a-f]{7,40}$/.test(sha)) {
    throw new Error(`SemVerge preview builds require a commit SHA, not ${input.sha || "<missing>"}.`);
  }
  return formatVersion({ ...parsed, prerelease: ["pr", String(input.pullRequest), `g${sha.slice(0, 7)}`], build: [] });
}

/**
 * Picks the version a preview previews: the planned next version when there is one,
 * otherwise the next patch of the current version, so a preview never claims an existing version.
 */
export function snapshotBaseVersion(nextVersion: string | undefined, currentVersion: string | undefined): string {
  if (nextVersion && parseVersion(nextVersion)) {
    return nextVersion;
  }
  if (currentVersion && parseVersion(currentVersion)) {
    return bumpVersion(currentVersion, "patch");
  }
  throw new Error("SemVerge preview builds need a current version from a release tag or package.json.");
}

/** Rewrites only the top-level version of a package.json, keeping its indentation and trailing newline. */
export function withPackageVersion(content: string, version: string): string {
  const value: unknown = JSON.parse(content);
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("package.json must contain a JSON object.");
  }
  const indent = content.match(/^[ \t]+(?=")/m)?.[0] ?? "  ";
  const trailing = content.endsWith("\n") ? "\n" : "";
  return `${JSON.stringify({ ...(value as Record<string, unknown>), version }, null, indent)}${trailing}`;
}

export function snapshotDistTag(pullRequest: number): string {
  return `pr-${pullRequest}`;
}
