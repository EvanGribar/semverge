# SemVerge on GitLab CI

SemVerge's release check and preview builds run in GitLab merge request pipelines. Release preparation and publication still run on GitHub Actions only.

| Feature | GitHub Actions | GitLab CI |
| --- | --- | --- |
| Release check on every change request | Yes | Yes (`semverge check`) |
| Installable preview builds | Yes | Yes (`semverge preview`) |
| Release PR, publication, transactional recovery | Yes | Not yet |

## Setup

Copy [templates/gitlab/semverge.gitlab-ci.yml](../templates/gitlab/semverge.gitlab-ci.yml) into your `.gitlab-ci.yml`, or include it. Each job clones SemVerge from GitHub at `SEMVERGE_REF` (default `v0`), builds the CLI, and runs `node $SEMVERGE_HOME/lib/cli.js`. SemVerge is not on npm, and the jobs need no token. `check` and `preview` reach `v0` with the first release that includes them; until then, set `SEMVERGE_REF` to `main`.

## What `semverge check` reads

It reads only GitLab's predefined variables and the local clone. No GitLab token is needed.

- **The change:** `CI_MERGE_REQUEST_TITLE`, `CI_MERGE_REQUEST_DESCRIPTION`, `CI_MERGE_REQUEST_LABELS` and `CI_MERGE_REQUEST_IID`. A conventional title, a `ship:` label or a `<!-- semverge -->` block states the change type, exactly as on GitHub. GitLab truncates the description, so put a semverge block near the top.
- **The current version:** the highest semver tag with your `release.tagPrefix` in the clone, or `package.json` when there are no tags. The template sets `GIT_DEPTH: 0` and fetches tags so the tags are there.
- **Changes already on the target branch:** commits between that tag and `CI_MERGE_REQUEST_DIFF_BASE_SHA`, read from commit messages. Merge commits are skipped, so squash merges or conventional commits on the merged branches are what count.

It prints the same summary as the GitHub check and exits 1 when the change type is missing. `--report semverge.env` writes `SEMVERGE_CHECK`, `SEMVERGE_CHANGE_TYPE`, `SEMVERGE_BUMP`, `SEMVERGE_CURRENT_VERSION` and `SEMVERGE_NEXT_VERSION` for `artifacts:reports:dotenv`, so later jobs can use them. `--json` prints the full result.

GitLab does not start a new pipeline when only a merge request's title or labels change. After fixing a missing type, push a commit or run the pipeline again.

## Preview builds

`semverge preview` runs the check, then packs the root package as [preview builds](preview-builds.md) describe, with the merge request IID in the version. The template keeps the tarball as a job artifact. `--publish` publishes it under the `pr-<iid>` dist-tag; SemVerge refuses when `CI_MERGE_REQUEST_SOURCE_PROJECT_ID` differs from the project, which means the merge request comes from a fork.

## Outside a merge request pipeline

Pass the change yourself:

```sh
semverge check --title "feat: add bulk exports" --labels ship:feature --base-sha "$(git rev-parse origin/main)"
```
