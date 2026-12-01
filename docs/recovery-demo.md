# Recovery demo: a killed npm publish, finished by a rerun

SemVerge's core promise is that a release cannot half-fail. If a run dies after npm accepted the package but before SemVerge recorded it, rerunning the release finishes the job without publishing the same version twice. `demo/recovery` reproduces that failure on demand.

```sh
pnpm install --frozen-lockfile && pnpm bundle   # only if dist/ is not current
cd demo/recovery
npm ci
npm run demo
```

CI runs it on every pull request in the `recovery demo` job, so each run's log is a public record.

## What it does

1. Starts a [Verdaccio](https://verdaccio.org) npm registry on `127.0.0.1` with no uplinks, so nothing can reach npmjs.org.
2. Creates a throwaway package and a merged release commit, and runs the bundled Action (`dist/index.cjs`) as it would run on a merged release pull request.
3. **Run 1:** SemVerge opens a draft release, records its transaction, and runs `npm publish`. The package's `postpublish` hook fires after the registry has accepted the tarball and `SIGKILL`s the whole SemVerge process group, like a runner dying mid-job. The registry now has the version; the transaction does not know.
4. **Run 2:** the same release runs again with no crash. SemVerge asks the registry whether the version exists, finds it, skips the publish, records `npm already contains the requested version; no duplicate publish was attempted.`, and finalizes the release.
5. Checks that npm attempted exactly one publish (counted by a `prepublishOnly` hook), the registry holds exactly one version, and exactly one GitHub release is published with a completed transaction.

## What is real and what is simulated

Real: the SemVerge Action bundle, the npm CLI, a real npm registry, and a real `SIGKILL` after a successful upload.

Simulated: the GitHub REST API. A small in-process server stands in for it, so the demo needs no token and touches no repository. It does not prove GitHub-side behavior.

The demo runs twice, once where GitHub returns draft releases by tag and once where it does not. In both, npm receives the package once. When drafts are hidden, the rerun cannot find the first draft, so it opens a second one and the first is left behind as an orphaned draft. Whether GitHub's release-by-tag endpoint returns drafts for this token still needs a live check; if it does not, SemVerge should look up drafts by listing releases.

Linux and macOS only, because the crash hook kills a process group.
