import { readFileSync } from "node:fs";

let cached: string | undefined;

/**
 * The version of the installed SemVerge package, read from its package.json.
 * Returns "unknown" when SemVerge runs from a bundle without its package metadata.
 */
export function semvergeVersion(): string {
  if (cached !== undefined) return cached;
  try {
    const value: unknown = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
    const manifest = value as { name?: unknown; version?: unknown };
    cached = manifest.name === "semverge" && typeof manifest.version === "string" ? manifest.version : "unknown";
  } catch {
    cached = "unknown";
  }
  return cached;
}
