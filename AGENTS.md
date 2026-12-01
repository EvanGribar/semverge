# AGENTS.md

Instructions for coding agents (Claude Code, Codex, Cursor, Copilot, Gemini, Antigravity and others) working in this repository. Humans should start with [README.md](README.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

## What SemVerge is

SemVerge is release-readiness automation for Node.js and GitHub. A GitHub Action (`action.yml`, bundled to `dist/index.cjs`) plans versions from pull-request metadata and conventional commits, prepares release PRs, publishes packages and GitHub releases idempotently, and verifies the result. The same deterministic engine is exposed as a CLI (`lib/cli.js` after a build) and as a read-only local MCP server (`semverge mcp`).

The release engine is deterministic. Optional AI assistance is advisory only and can never change a version, readiness result, publication or transaction state. Keep it that way.

## Setup and commands

Use pnpm (CI pins 10.32.1) and Node 20 or newer. Do not use npm in the root package; `cloud/` and `website/` are separate npm projects with their own lockfiles.

```sh
pnpm install --frozen-lockfile   # install
pnpm typecheck                   # tsc --noEmit
pnpm test                        # vitest, all tests under tests/
pnpm vitest run tests/cli.test.ts  # one test file
pnpm build                       # compile src/ to lib/ (gitignored)
pnpm bundle                      # rebuild the Action bundle in dist/
pnpm verify                      # typecheck + test + build + bundle; run before finishing
```

`pnpm verify` is the definition of done for changes to the root package. CI runs it on Linux, macOS and Windows with Node 20, 22 and 24, then fails if `dist/index.cjs` or `dist/index.cjs.map` differ from the committed files.

Other workspaces:

- `cloud/` (Next.js app and its HTTP MCP endpoint): `cd cloud && npm ci && npm test && npm run build && npm run test:mcp`.
- `platform/` (single-operator reliability workspace, Node 24.13.x): `pnpm platform:build && pnpm platform:test`.
- `website/` (static marketing site): `cd website && npm ci && npm run build`.

## Repository map

| Path | Contents |
| --- | --- |
| `src/action.ts` | GitHub Action entry point; bundled into `dist/index.cjs` |
| `src/cli.ts` | CLI entry point (`semverge <command>`) |
| `src/mcp.ts` | Local stdio MCP server; read-only tools only |
| `src/release-operations.ts` | Local plan, readiness, explain and inspect operations shared by the CLI and MCP |
| `src/release.ts`, `src/workspace-release.ts`, `src/semver.ts`, `src/changes.ts` | Version planning |
| `src/transaction.ts`, `src/plugin-sdk.ts` | Durable release transactions and the transactional plugin SDK |
| `src/pr-check.ts`, `src/snapshot.ts` | Pull request release check and preview builds, shared by the Action and the CLI |
| `src/ci-context.ts`, `src/local-history.ts` | GitLab CI merge request context and local tag and commit history for `semverge check` and `preview` |
| `src/verification.ts`, `src/health.ts` | Post-release verification |
| `src/registries.ts`, `src/npm.ts`, `src/version-*.ts` | Registry adapters and version file updaters |
| `src/ai.ts`, `src/release-assistance.ts`, `src/metadata-inference.ts` | Optional, advisory AI features |
| `tests/` | Vitest suites; `tests/conformance/` covers edge cases; golden files live in `tests/fixtures/` |
| `fixtures/` | Fixture repositories used by `tests/fixture-repos.test.ts` |
| `docs/` | User and design documentation; `docs/agent-first.md` covers MCP use |
| `demo/recovery/` | Recovery demo against a local Verdaccio registry; its own npm project (`npm ci && npm run demo`) |
| `templates/gitlab/` | GitLab CI template for `semverge check` and `semverge preview` |
| `plugins/semverge/` | Agent plugin (skills plus an HTTP MCP config for the Cloud endpoint) |
| `.agents/` | Tool-specific rules and a workflow skill that point back to this file |

## Rules

- **Commit the Action bundle.** After changing anything `src/action.ts` imports, run `pnpm bundle` and commit `dist/index.cjs` and `dist/index.cjs.map`. Never edit `dist/` by hand.
- **Conventional commits.** SemVerge releases itself from commit and PR titles (`feat:`, `fix:`, `docs:`, `chore:`, `test:`, `feat!:` for breaking changes). The title decides the version bump.
- **Stay deterministic and fail closed.** Release decisions come from explicit metadata, labels and commits. Do not add network calls, randomness or model output to the planning, readiness, publication or verification paths.
- **Keep MCP read-only.** Local MCP tools must keep `readOnlyHint: true`, take no paths, credentials or command results as input, and never run configured commands. Anything that prepares, publishes or recovers needs server-enforced approvals before it can be exposed.
- **CLI and MCP must agree.** Each MCP tool returns exactly what its CLI equivalent prints with `--json` (or by default for `plan --summary`, `readiness` and `inspect`). `tests/agent-mcp.test.ts` enforces this; extend it when you add a tool.
- **Workflow safety.** Never add `pull_request_target` steps that run fork code with write permissions. Keep workflow permissions least-privilege. `tests/repository-hygiene.test.ts` guards several of these.
- **Plugins.** Plugins target `apiVersion: 1`. Side effects are serializable effect descriptors; every effect kind needs a registered executor with a `detect` check so recovery reruns stay idempotent. Load privilege-critical plugin code only from the merged default branch.
- **No secrets.** Never commit tokens or keys. AI providers read keys from the environment (for example `OPENAI_API_KEY`), never from `.semverge.yml`.
- **Do not overclaim.** Unit tests and fixtures prove repository-owned behavior only. Do not describe GitHub delivery, provider credentials or hosted timing as verified unless something outside the repository proved it.

## Using SemVerge from an agent

No npm package is published yet. Build this checkout, then call the CLI by path or register the MCP server:

```sh
pnpm install --frozen-lockfile && pnpm build
claude mcp add --transport stdio semverge -- node /absolute/semverge/lib/cli.js mcp --checkout /absolute/project
codex mcp add semverge -- node /absolute/semverge/lib/cli.js mcp --checkout /absolute/project
```

MCP tools: `analyze_repository`, `plan_release`, `explain_release`, `check_readiness`, `inspect_release`. See [docs/agent-first.md](docs/agent-first.md).

For scripted CLI use:

- `plan`, `readiness` and `inspect` always print JSON. `check`, `preview`, `doctor`, `explain`, `infer`, `migrate`, `recover`, `verify` and `version` print JSON with `--json`.
- With `--json`, a failure that produced no report prints `{"status":"error","command":...,"exitCode":...,"message":...}` on stdout; the message also goes to stderr.
- Exit codes: `0` success; `1` error, blocked readiness, verification mismatch or invalid configuration; `2` incomplete evidence (`readiness` unverified, `inspect` unavailable, `verify` unavailable).
- Nothing prompts or reads stdin, so every command is safe to run non-interactively.
