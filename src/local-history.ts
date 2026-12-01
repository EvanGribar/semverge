import { execFile as execFileCallback } from "node:child_process";
import { promisify } from "node:util";
import { parseChange } from "./changes.js";
import { compareVersions, parseVersion } from "./semver.js";
import type { ReleaseChange } from "./types.js";

const execFile = promisify(execFileCallback);

async function git(cwd: string, args: string[]): Promise<string> {
  const { stdout } = await execFile("git", args, { cwd, encoding: "utf8", maxBuffer: 1024 * 1024 * 20 });
  return stdout;
}

/** The highest semver tag with the prefix in the local clone, or null when there is none. */
export async function latestLocalReleaseTag(cwd: string, tagPrefix: string): Promise<{ tag: string; version: string } | null> {
  let selected: { tag: string; version: string } | null = null;
  for (const tag of (await git(cwd, ["tag", "--list"])).split(/\r?\n/).map((line) => line.trim()).filter(Boolean)) {
    const version = tag.startsWith(tagPrefix) ? tag.slice(tagPrefix.length) : tag;
    if (!parseVersion(version)) continue;
    if (!selected || compareVersions(version, selected.version) > 0) {
      selected = { tag, version };
    }
  }
  return selected;
}

/**
 * Changes on the base branch since the tag, read from local commit messages. Merge commits are
 * skipped, so squash merges or conventional merge-commit bodies are what count.
 * Returns undefined when the clone does not have the commits (for example a shallow clone).
 */
export async function localChangesSince(cwd: string, tag: string | null, baseSha: string): Promise<ReleaseChange[] | undefined> {
  const range = tag ? `${tag}..${baseSha}` : baseSha;
  let output: string;
  try {
    output = await git(cwd, ["log", "--no-merges", "--format=%H%x1f%B%x1e", range]);
  } catch {
    return undefined;
  }
  return output.split("\x1e").map((entry) => entry.trim()).filter(Boolean).map((entry) => {
    const [sha = "", message = ""] = entry.split("\x1f");
    return parseChange({ title: message.split(/\r?\n/, 1)[0] ?? "", body: message, source: "commit", sha });
  });
}
