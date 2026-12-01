# Preview builds per pull request

SemVerge can pack an installable build of every open pull request, so reviewers and users can try a change before it merges. It is the same idea as Changesets snapshot releases.

## Versions

A preview previews the release the pull request is headed for. The version is the release check's next version with the pull request number and commit appended:

```
1.3.0-pr.42.g1a2b3c4
```

It sorts below `1.3.0` and above `1.2.x`, so `npm install semverge@^1.2.0` never picks it up by accident. When the pull request does not bump the version, the preview uses the next patch.

## Tarball previews (default, no secrets)

```yaml
on:
  pull_request:
    types: [opened, synchronize, reopened, ready_for_review]
permissions:
  contents: read
  pull-requests: read
jobs:
  preview:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      # install your dependencies here if packing builds the package
      - id: semverge
        uses: EvanGribar/semverge@v0
        with:
          snapshot: 'true'
      - uses: actions/upload-artifact@v7
        with:
          name: preview-pr-${{ github.event.pull_request.number }}
          path: ${{ steps.semverge.outputs.snapshot-tarball }}
```

SemVerge writes the preview version into `package.json`, runs `npm pack` (which runs your `prepack` script), and restores `package.json`. The job summary shows the version and the install command. Download the tarball from the run's artifacts and run `npm install ./<file>.tgz`.

This works for pull requests from forks, because nothing needs a secret. SemVerge's own `preview.yml` workflow does this.

## Published previews (opt in)

Set `snapshot-publish: 'true'` and give the step an npm token (`NODE_AUTH_TOKEN`, with `actions/setup-node`'s `registry-url`) to publish each preview under the `pr-<number>` dist-tag:

```sh
npm install your-package@pr-42
```

Rules SemVerge enforces:

- It never publishes a pull request from a fork, even when the workflow could.
- It publishes under `pr-<number>` only, so `latest` never moves.
- It checks the registry first and does not publish a version that already exists.

Publishing a preview runs the pull request's own pack scripts with your npm token, so only turn this on where everyone who can open a same-repository pull request is trusted with that token. SemVerge's own workflow does not publish previews.

Only a root, non-private package is supported for now; workspace previews are not.
