# How SemVerge releases itself

SemVerge publishes the `semverge` npm package with SemVerge. Nothing else cuts releases for this repository.

## The flow

1. Every push to `main` runs `.github/workflows/release.yml`. SemVerge plans the next version from merged pull requests and keeps the `semverge/release` pull request up to date.
2. Merging that release pull request runs the same workflow on the merge commit. SemVerge creates a draft GitHub release that holds the release transaction, runs `npm publish --provenance` (the `prepack` script builds `lib/` first), records the publish in the transaction, and then finalizes the GitHub release.
3. If the run dies after npm accepted the package but before SemVerge recorded it, rerun the workflow. SemVerge reads the transaction from the draft release, asks the npm registry whether the version already exists, and skips the publish when it does. [recovery-demo.md](recovery-demo.md) reproduces exactly that failure.

`.semverge.yml` turns this on:

```yaml
publishing:
  npm:
    enabled: true
    provenance: true
```

## One-time setup (maintainer only)

These steps change npm and repository settings, so they are not automated:

1. Sign in to npmjs.com as the account that will own `semverge` and create a granular access token with read and write access to packages. The first publish has to use a token, because npm only lets you add a trusted publisher to a package that already exists.
2. Add it to this repository as the Actions secret `NPM_TOKEN`.
3. Merge the open `chore(release): v…` pull request. The release workflow publishes the package with provenance.
4. Optional, after the first publish: on npmjs.com, add this repository's `release.yml` workflow as a trusted publisher for `semverge`, then delete the `NPM_TOKEN` secret. npm then authenticates the workflow through OIDC (`id-token: write` is already granted).

Do not merge a release pull request before `NPM_TOKEN` exists. The publish would fail with a 401 and leave a draft release with a failed npm step. That state is recoverable (add the secret, rerun the workflow), but it is a needless failed release.

## Runtime

The Action runs on `node24`; GitHub removed the `node20` Actions runtime in September 2026. The CLI still supports Node 20 or newer.
