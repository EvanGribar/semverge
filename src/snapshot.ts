import { exec as execCallback } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { promisify } from "node:util";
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

export interface PackedPreview {
  name: string;
  version: string;
  tarball: string;
  distTag: string;
  published: boolean;
  alreadyPublished: boolean;
}

export interface PackPreviewInput {
  workspace: string;
  nextVersion?: string;
  currentVersion?: string;
  number: number;
  sha: string;
  /** Publish under the pr-<number> dist-tag. Callers must refuse forks before passing true. */
  publish: boolean;
}

const execAsync = promisify(execCallback);

function shellOptions(cwd: string) {
  return { cwd, shell: process.env.ComSpec ?? "/bin/sh", maxBuffer: 1024 * 1024 * 20 };
}

/**
 * Packs the workspace's root package at its preview version and restores package.json afterwards.
 * Runs the package's own pack scripts, like any CI build of the change.
 */
export async function packPreview(input: PackPreviewInput, versionExists: (name: string, version: string, cwd: string) => Promise<boolean>): Promise<PackedPreview> {
  const manifestPath = join(input.workspace, "package.json");
  if (!existsSync(manifestPath)) {
    throw new Error("SemVerge preview builds need a package.json at the workspace root.");
  }
  const original = readFileSync(manifestPath, "utf8");
  const manifest = JSON.parse(original) as { name?: string; version?: string; private?: boolean };
  if (!manifest.name || manifest.private === true) {
    throw new Error("SemVerge preview builds need a named, non-private root package; workspace previews are not supported yet.");
  }
  const version = snapshotVersion({
    baseVersion: snapshotBaseVersion(input.nextVersion, input.currentVersion ?? manifest.version),
    pullRequest: input.number,
    sha: input.sha
  });
  const destination = join(input.workspace, ".semverge-preview");
  mkdirSync(destination, { recursive: true });
  let tarball: string;
  writeFileSync(manifestPath, withPackageVersion(original, version));
  try {
    const { stdout } = await execAsync(`npm pack --json --pack-destination "${destination}"`, shellOptions(input.workspace));
    const packed = JSON.parse(stdout.slice(Math.max(0, stdout.search(/^\[/m)))) as Array<{ filename?: string }>;
    const filename = packed[0]?.filename;
    if (!filename) {
      throw new Error("npm pack did not report a tarball.");
    }
    tarball = join(destination, basename(filename));
  } finally {
    writeFileSync(manifestPath, original);
  }
  const distTag = snapshotDistTag(input.number);
  let alreadyPublished = false;
  if (input.publish) {
    alreadyPublished = await versionExists(manifest.name, version, input.workspace);
    if (!alreadyPublished) {
      await execAsync(`npm publish "${tarball}" --tag ${distTag}`, shellOptions(input.workspace));
    }
  }
  return { name: manifest.name, version, tarball, distTag, published: input.publish, alreadyPublished };
}

/** The install instructions for a packed or published preview, as Markdown lines. */
export function previewMarkdown(preview: PackedPreview, label: string, sha: string, artifactWhere: string): string {
  const lines = [`### SemVerge preview build for ${label}`, "", `Built \`${preview.name}@${preview.version}\` from ${sha.slice(0, 7)}.`, ""];
  if (preview.alreadyPublished) {
    lines.push("That version was already in the registry, so it was not published again.", "");
  }
  if (preview.published) {
    lines.push("Install it with:", "", "```sh", `npm install ${preview.name}@${preview.distTag}`, "```", "");
  } else {
    lines.push(`The tarball is \`${basename(preview.tarball)}\`. Download it from ${artifactWhere}, then install it with:`, "", "```sh", `npm install ./${basename(preview.tarball)}`, "```", "");
  }
  return lines.join("\n");
}
