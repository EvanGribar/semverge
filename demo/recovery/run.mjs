#!/usr/bin/env node
// SemVerge recovery demo: kill a real `npm publish` right after the registry accepts the
// package, then rerun the release and show it finishing without publishing twice.
//
// Real parts: the bundled SemVerge Action (dist/index.cjs), the npm CLI, and a Verdaccio
// npm registry running on 127.0.0.1. Simulated part: the GitHub REST API, served by a small
// in-process mock so the run needs no GitHub token. Nothing is sent to npmjs.org or GitHub.
//
// Usage: npm ci && npm run demo   (Linux or macOS; Node 22 or newer)

import { execFileSync, spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { createServer as createNetServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(here, "../..");
const actionBundle = join(repositoryRoot, "dist", "index.cjs");
const verdaccioBin = join(here, "node_modules", "verdaccio", "bin", "verdaccio");
const packageName = "semverge-recovery-demo-pkg";
const version = "1.0.0";
const tag = `v${version}`;

if (process.platform === "win32") {
  console.error("The recovery demo kills a process group, so it runs on Linux and macOS only.");
  process.exit(1);
}
for (const [path, hint] of [[actionBundle, "run pnpm bundle in the repository root"], [verdaccioBin, "run npm ci in demo/recovery"]]) {
  if (!existsSync(path)) {
    console.error(`Missing ${path}; ${hint}.`);
    process.exit(1);
  }
}

function step(message) {
  console.log(`\n==> ${message}`);
}

function freePort() {
  return new Promise((resolvePort, reject) => {
    const server = createNetServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolvePort(port));
    });
  });
}

async function waitFor(url, attempts = 100) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // not listening yet
    }
    await new Promise((done) => setTimeout(done, 100));
  }
  throw new Error(`${url} did not come up.`);
}

async function startRegistry(work) {
  const port = await freePort();
  const storage = join(work, "registry-storage");
  mkdirSync(storage, { recursive: true });
  const configPath = join(work, "verdaccio.yaml");
  writeFileSync(configPath, [
    `storage: ${storage}`,
    "auth:",
    "  htpasswd:",
    `    file: ${join(work, "htpasswd")}`,
    "    max_users: 10",
    "uplinks: {}",
    "packages:",
    "  '**':",
    "    access: $all",
    "    publish: $authenticated",
    "    unpublish: $authenticated",
    "log: { type: stdout, format: pretty, level: error }",
    ""
  ].join("\n"));
  const child = spawn(process.execPath, [verdaccioBin, "--config", configPath, "--listen", `127.0.0.1:${port}`], { stdio: ["ignore", "ignore", "inherit"] });
  const url = `http://127.0.0.1:${port}`;
  await waitFor(`${url}/-/ping`);
  const response = await fetch(`${url}/-/user/org.couchdb.user:demo`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "demo", password: "local-demo-only", type: "user", roles: [], date: new Date().toISOString() })
  });
  const { token } = await response.json();
  if (!token) throw new Error("Verdaccio did not issue a local token.");
  const npmrc = join(work, "npmrc");
  writeFileSync(npmrc, `registry=${url}/\n//127.0.0.1:${port}/:_authToken=${token}\n`);
  return { url, npmrc, stop: () => child.kill("SIGTERM") };
}

async function registryVersions(url) {
  const response = await fetch(`${url}/${packageName}`);
  if (response.status === 404) return [];
  const document = await response.json();
  return Object.keys(document.versions ?? {});
}

function createWorkspace(work) {
  const workspace = join(work, "workspace");
  const hooks = join(work, "hooks");
  mkdirSync(workspace, { recursive: true });
  mkdirSync(hooks, { recursive: true });
  // Counts every publish npm actually attempts, crashed or not.
  writeFileSync(join(hooks, "count-attempt.cjs"), `require("node:fs").appendFileSync(${JSON.stringify(join(work, "publish-attempts.log"))}, "publish\\n");\n`);
  // Runs after the registry has accepted the tarball. When asked to, it SIGKILLs the whole
  // SemVerge process group, like a runner dying mid-job, before SemVerge can record the publish.
  writeFileSync(join(hooks, "crash-after-publish.cjs"), [
    "const { readFileSync } = require(\"node:fs\");",
    "if (process.env.SEMVERGE_DEMO_CRASH === \"1\") {",
    `  const pgid = Number(readFileSync(${JSON.stringify(join(work, "action.pgid"))}, "utf8"));`,
    "  process.kill(-pgid, \"SIGKILL\");",
    "}",
    ""
  ].join("\n"));
  const files = {
    "package.json": `${JSON.stringify({
      name: packageName,
      version,
      description: "Throwaway package for the SemVerge recovery demo.",
      main: "index.js",
      files: ["index.js"],
      scripts: {
        prepublishOnly: `node ${join(hooks, "count-attempt.cjs")}`,
        postpublish: `node ${join(hooks, "crash-after-publish.cjs")}`
      }
    }, null, 2)}\n`,
    "index.js": "module.exports = \"recovered\";\n",
    ".semverge.yml": "release:\n  branch: semverge/release\nhealth:\n  enabled: false\npublishing:\n  npm:\n    enabled: true\n",
    "RELEASE_NOTES.md": `# What's new in ${version}\n\nFirst release of the recovery demo package.\n`,
    "release-manifest.json": `${JSON.stringify({
      schemaVersion: 2,
      mode: "single",
      version,
      channel: "stable",
      packages: [{ id: packageName, name: packageName, directory: "", ecosystem: "node", version, customerNotes: "RELEASE_NOTES.md", private: false, releaseable: true }]
    }, null, 2)}\n`
  };
  for (const [path, content] of Object.entries(files)) {
    writeFileSync(join(workspace, path), content);
  }
  const git = (...args) => execFileSync("git", args, { cwd: workspace, encoding: "utf8" }).trim();
  git("init", "--quiet", "--initial-branch=main");
  git("add", ".");
  git("-c", "user.name=SemVerge demo", "-c", "user.email=demo@semverge.invalid", "commit", "--quiet", "-m", `chore(release): ${tag}`);
  return { workspace, files, mergeSha: git("rev-parse", "HEAD") };
}

// A minimal GitHub REST API: repository files at the merge commit, git refs, and releases.
// draftsByTag controls whether GET /releases/tags/{tag} returns draft releases.
function startGitHub({ files, mergeSha, draftsByTag }) {
  const releases = [];
  const tags = new Map();
  let nextId = 1;
  const server = createServer(async (request, response) => {
    const url = new URL(request.url, "http://localhost");
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : undefined;
    const send = (status, value) => {
      response.writeHead(status, { "content-type": "application/json" });
      response.end(JSON.stringify(value));
    };
    const path = decodeURIComponent(url.pathname.replace(/^\/repos\/demo\/recovery/, ""));
    let match;
    if (request.method === "GET" && path === "") {
      return send(200, { full_name: "demo/recovery", name: "recovery", owner: { login: "demo" }, default_branch: "main", html_url: "https://github.invalid/demo/recovery" });
    }
    if (request.method === "GET" && (match = path.match(/^\/contents\/(.+)$/))) {
      const content = files[match[1]];
      return content === undefined || (url.searchParams.get("ref") ?? mergeSha) !== mergeSha
        ? send(404, { message: "Not Found" })
        : send(200, { type: "file", path: match[1], encoding: "base64", content: Buffer.from(content).toString("base64") });
    }
    if (request.method === "GET" && (match = path.match(/^\/git\/ref\/tags\/(.+)$/))) {
      const sha = tags.get(match[1]);
      return sha ? send(200, { ref: `refs/tags/${match[1]}`, object: { sha, type: "commit" } }) : send(404, { message: "Not Found" });
    }
    if (request.method === "GET" && (match = path.match(/^\/releases\/tags\/(.+)$/))) {
      const release = releases.find((item) => item.tag_name === match[1] && (draftsByTag || !item.draft));
      return release ? send(200, release) : send(404, { message: "Not Found" });
    }
    if (request.method === "POST" && path === "/releases") {
      const release = { id: nextId++, tag_name: body.tag_name, target_commitish: body.target_commitish, name: body.name, body: body.body, draft: body.draft === true, prerelease: body.prerelease === true, assets: [], html_url: `https://github.invalid/demo/recovery/releases/${nextId - 1}` };
      releases.push(release);
      return send(201, release);
    }
    if (request.method === "PATCH" && (match = path.match(/^\/releases\/(\d+)$/))) {
      const release = releases.find((item) => item.id === Number(match[1]));
      if (!release) return send(404, { message: "Not Found" });
      Object.assign(release, Object.fromEntries(Object.entries(body).filter(([key]) => ["body", "draft", "tag_name"].includes(key))));
      if (release.draft === false) tags.set(release.tag_name, release.target_commitish);
      return send(200, release);
    }
    if (request.method === "GET" && (match = path.match(/^\/releases\/(\d+)$/))) {
      const release = releases.find((item) => item.id === Number(match[1]));
      return release ? send(200, release) : send(404, { message: "Not Found" });
    }
    return send(500, { message: `The demo GitHub API does not handle ${request.method} ${url.pathname}` });
  });
  return new Promise((resolveServer) => {
    server.listen(0, "127.0.0.1", () => resolveServer({
      url: `http://127.0.0.1:${server.address().port}`,
      releases,
      stop: () => server.close()
    }));
  });
}

function runAction({ work, workspace, mergeSha, githubUrl, registry, crash }) {
  const eventPath = join(work, "event.json");
  writeFileSync(eventPath, JSON.stringify({
    action: "closed",
    pull_request: {
      number: 1,
      title: `chore(release): ${tag}`,
      body: "",
      html_url: "https://github.invalid/demo/recovery/pull/1",
      state: "closed",
      merged: true,
      merged_at: new Date().toISOString(),
      merge_commit_sha: mergeSha,
      head: { ref: "semverge/release", sha: mergeSha, repo: { full_name: "demo/recovery" } },
      base: { ref: "main", sha: mergeSha },
      labels: []
    }
  }));
  const outputPath = join(work, `outputs-${crash ? "crash" : "rerun"}.txt`);
  writeFileSync(outputPath, "");
  const environment = {
    PATH: process.env.PATH,
    HOME: work,
    GITHUB_API_URL: githubUrl,
    GITHUB_REPOSITORY: "demo/recovery",
    GITHUB_EVENT_NAME: "pull_request",
    GITHUB_EVENT_PATH: eventPath,
    GITHUB_WORKSPACE: workspace,
    GITHUB_OUTPUT: outputPath,
    "INPUT_GITHUB-TOKEN": "demo-token",
    INPUT_CONFIG: ".semverge.yml",
    npm_config_userconfig: registry.npmrc,
    npm_config_registry: `${registry.url}/`,
    npm_config_update_notifier: "false",
    npm_config_fund: "false",
    npm_config_audit: "false",
    SEMVERGE_DEMO_CRASH: crash ? "1" : "0"
  };
  return new Promise((resolveRun) => {
    // detached makes the Action the leader of its own process group, so the crash hook can
    // kill the Action, its shell and npm together.
    const child = spawn(process.execPath, [actionBundle], { cwd: workspace, env: environment, detached: true, stdio: ["ignore", "pipe", "pipe"] });
    writeFileSync(join(work, "action.pgid"), String(child.pid));
    let output = "";
    child.stdout.on("data", (chunk) => { output += chunk; process.stdout.write(`    ${String(chunk).replace(/\n(?!$)/g, "\n    ")}`); });
    child.stderr.on("data", (chunk) => { output += chunk; process.stdout.write(`    ${String(chunk).replace(/\n(?!$)/g, "\n    ")}`); });
    child.on("exit", (code, signal) => resolveRun({ code, signal, output, outputs: readFileSync(outputPath, "utf8") }));
  });
}

function transactionOf(release) {
  const match = release?.body?.match(/<!-- semverge-progress (\{[\s\S]*?\}) -->/);
  if (!match) return undefined;
  try {
    return JSON.parse(match[1]);
  } catch {
    return undefined;
  }
}

function attempts(work) {
  const log = join(work, "publish-attempts.log");
  return existsSync(log) ? readFileSync(log, "utf8").trim().split("\n").filter(Boolean).length : 0;
}

export async function runScenario({ draftsByTag }) {
  const work = mkdtempSync(join(tmpdir(), "semverge-recovery-"));
  const registry = await startRegistry(work);
  const { workspace, files, mergeSha } = createWorkspace(work);
  const github = await startGitHub({ files, mergeSha, draftsByTag });
  const failures = [];
  const expect = (condition, message) => {
    console.log(`    ${condition ? "ok  " : "FAIL"} ${message}`);
    if (!condition) failures.push(message);
  };
  try {
    console.log(`Registry: ${registry.url} (Verdaccio, no uplinks). GitHub API: ${github.url} (simulated; draft releases ${draftsByTag ? "are" : "are not"} returned by tag).`);

    step(`Run 1: release ${packageName}@${version}, killing SemVerge right after npm accepts the package`);
    const first = await runAction({ work, workspace, mergeSha, githubUrl: github.url, registry, crash: true });
    expect(first.signal === "SIGKILL", `SemVerge was killed mid-publish (signal ${first.signal ?? "none"}, exit ${first.code ?? "none"})`);
    expect((await registryVersions(registry.url)).includes(version), `the registry already has ${version}`);
    expect(attempts(work) === 1, `npm attempted 1 publish (counted ${attempts(work)})`);
    const crashedDraft = github.releases.find((release) => release.draft);
    const crashedTransaction = transactionOf(crashedDraft);
    const crashedEvent = crashedTransaction?.events?.find((event) => event.key === `package:${packageName}`);
    expect(Boolean(crashedDraft), "a draft GitHub release holds the unfinished transaction");
    expect(!crashedEvent, "the transaction never recorded the npm publish, so it looks unfinished");

    step("Run 2: rerun the same release with no crash");
    const second = await runAction({ work, workspace, mergeSha, githubUrl: github.url, registry, crash: false });
    expect(second.code === 0, `the rerun finished (exit ${second.code})`);
    expect(attempts(work) === 1, `npm still attempted only 1 publish (counted ${attempts(work)})`);
    expect(/already contains the requested version|treating publication as already complete/i.test(second.output), "SemVerge found the version in the registry and skipped the publish");
    const versions = await registryVersions(registry.url);
    expect(versions.length === 1 && versions[0] === version, `the registry holds exactly one version: ${versions.join(", ")}`);
    const published = github.releases.filter((release) => !release.draft && release.tag_name === tag);
    expect(published.length === 1, `exactly one published GitHub release for ${tag} (found ${published.length})`);
    const finalTransaction = transactionOf(published[0]);
    const finalEvent = finalTransaction?.events?.find((event) => event.key === `package:${packageName}`);
    expect(finalTransaction?.published === true, "the final transaction is marked published");
    expect(finalEvent?.status === "completed" && /no duplicate publish/i.test(finalEvent?.detail ?? ""), `the transaction records the skipped duplicate: "${finalEvent?.detail ?? "missing"}"`);
    const leftoverDrafts = github.releases.filter((release) => release.draft).length;
    console.log(`    note ${leftoverDrafts} leftover draft release(s) on the simulated GitHub side`);
    return { failures, leftoverDrafts };
  } finally {
    github.stop();
    registry.stop();
    if (process.env.SEMVERGE_DEMO_KEEP !== "1") {
      rmSync(work, { recursive: true, force: true });
    } else {
      console.log(`Kept ${work}`);
    }
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const results = [];
  for (const draftsByTag of [true, false]) {
    console.log(`\n######## Scenario: GitHub ${draftsByTag ? "returns" : "hides"} draft releases by tag ########`);
    results.push(await runScenario({ draftsByTag }));
  }
  const failures = results.flatMap((result) => result.failures);
  console.log(failures.length === 0
    ? "\nRecovery demo passed: the killed publish was finished by the rerun, and npm received the package exactly once."
    : `\nRecovery demo failed:\n- ${failures.join("\n- ")}`);
  process.exit(failures.length === 0 ? 0 : 1);
}
