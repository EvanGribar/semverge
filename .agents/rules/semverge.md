# SemVerge Agent Rules

The full, tool-neutral instructions live in [AGENTS.md](../../AGENTS.md) at the repository root. Read it before making changes. The short version:

## Development Workflows

- **Install**: `pnpm install --frozen-lockfile` (pnpm 10.32.1, Node 20+). Do not use npm in the root package.
- **Testing**: `pnpm test`, or one file with `pnpm vitest run tests/<file>.test.ts`.
- **Validation**: `pnpm verify` (typecheck, test, build, bundle) before you finish. Commit `dist/index.cjs` and `dist/index.cjs.map` when Action code changes.
- **Convention**: Commits and PR titles follow conventional commits (`feat:`, `fix:`, `chore:`, `test:`, `docs:`, `feat!:`) because SemVerge derives its own version bump from them.

## Plugins & Transactional Side Effects

- Plugins must target API version `1`.
- Side effects must be modeled as serializable effect descriptors in hooks (`publish`, `recover`, etc.).
- Executors must be registered in the plugin for all effect kinds.
- Implement the `detect` interface in executors to verify if a side effect has already occurred. This ensures idempotency during recovery reruns.
- The `recover` hook must actively reconcile state rather than simply log it.

## Agent Interfaces

- Local MCP tools stay read-only and return the same JSON as their CLI equivalents. `tests/agent-mcp.test.ts` enforces this.
- The release engine stays deterministic; AI features are advisory only.

## Branch Security

- Privilege-critical plugin logic should only load from the merged/default-branch workspace, never from untrusted PR branches.
