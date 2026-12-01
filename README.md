# SemVerge

**SemVerge stops updates to an AI tool from quietly breaking the assistants that use it.**

AI assistants such as Claude, ChatGPT and Copilot use outside tools through MCP servers. When the people who build a tool rename something or remove an option, every assistant, saved prompt and script built for the old version can stop working, usually without a clear error. Those changes often ship as a small update, so nobody is warned.

SemVerge reads what a tool shows assistants, compares it with the last release, picks the honest version number, and writes plain-English release notes that say exactly what changed and what to fix.

## The problem

These are real changes from popular MCP servers. The first two shipped in a minor release:

- A browser automation server renamed its `take_memory_snapshot` tool to `take_heapsnapshot`. Prompts and scripts that used the old name got "tool not found".
- The same server changed `upload_file`'s `filePath` input to a list called `filePaths`.
- A search tool renamed its `query` input to `search_query`. Clients kept sending `query`, the server ignored it, and searches quietly returned the wrong results.

An assistant that reads the tool list fresh every time can sometimes cope. Saved prompts, skills, scripts, cached tool lists and code that reads a tool's results can't. The version number is the one signal everyone downstream already watches, and today it is set by hand from pull request titles, so it misses these changes.

## What SemVerge does

1. **Saves what assistants see.** It asks your server for its tools, prompts and resources (it never calls a tool) and saves the answer to `agent-interface.json` in your repository, like a lockfile.
2. **Checks every pull request.** It compares the server with the saved file and explains each difference in plain English. If a change would break assistants and the pull request doesn't say so, the check fails.
3. **Makes the release follow it.** When you release, SemVerge compares the saved file with the one from your last release. A break makes it a major version, even if every pull request was labelled as a small feature, and the release notes list each change and what to do about it.

Here is part of the release notes SemVerge writes when a server went from v1.7.0 to the changes above and the only pull request said `feat: add a timeout to navigate`:

```text
What's new in 2.0.0

3 changes to what agents see will break agents, saved prompts and scripts built
for v1.7.0.

Changes for agents since v1.7.0
- Tool "take_memory_snapshot": The tool was removed. Agents, saved prompts and
  scripts that call it will get "tool not found". It looks like it was renamed
  to "take_heapsnapshot".
- Tool "upload_file": Input "filePath" was removed. Every call written for the
  old version sends it, so those calls will be rejected or the value will be
  ignored. It looks like it was renamed to "filePaths".
- Tool "upload_file": New required input "filePaths". Calls written for the old
  version don't send it, so they will be rejected.
- Tool "navigate": New optional input "timeout". Existing calls keep working.
- Tool "take_heapsnapshot": New tool. Agents can start using it. Nothing
  existing changes.
```

Without SemVerge, the same release would have been 1.8.0.

**If you use someone else's server** instead of building one, SemVerge can save what it looks like today and check it every day, so you hear about a change before your assistants hit it. See [Watching a server you depend on](docs/agent-interface.md#watching-a-server-you-depend-on).

## Get started

You need a GitHub repository that builds an MCP server. Any language works, as long as the server can be started with a command or reached at an address.

**1. Tell SemVerge how to start your server** in `.semverge.yml`:

```yaml
agentInterface:
  server:
    command: node dist/index.js
```

**2. Check pull requests.** Add `.github/workflows/agent-interface.yml`:

```yaml
name: Agent interface

on:
  pull_request:
  workflow_dispatch:

permissions:
  contents: read

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      # Install and build your server here, for example:
      - run: npm ci && npm run build
      - uses: EvanGribar/semverge/agent-interface@main
```

Run it once by hand from the Actions tab. With no saved file yet, it saves `agent-interface.json` and shows it in the run summary for you to commit. After that, commit an updated file whenever your change alters what assistants see; its diff shows reviewers exactly what changed.

**3. Release with SemVerge.** Add `.github/workflows/release.yml`:

```yaml
name: Release

on:
  push:
    branches: [main]
  pull_request:
    types: [closed]
  release:
    types: [published]

concurrency:
  group: semverge-${{ github.repository }}
  cancel-in-progress: false

permissions:
  contents: write
  pull-requests: write
  actions: read

jobs:
  semverge:
    if: github.event_name != 'pull_request' || github.event.pull_request.merged == true
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        if: github.event_name == 'push' || (github.event_name == 'pull_request' && github.event.pull_request.merged == true)
        with:
          fetch-depth: 0
          ref: ${{ github.event.pull_request.merge_commit_sha || github.sha }}
      - uses: EvanGribar/semverge@v0
```

On every push to `main`, SemVerge keeps a release pull request open with the next version, the release notes and a changelog entry. It updates the version in `package.json`, `pyproject.toml` or `Cargo.toml`, and in an MCP Registry `server.json` if you [ask it to](docs/agent-interface.md#keeping-the-registry-version-in-step). When you merge that pull request, SemVerge tags the exact merge commit and creates the GitHub release. It does not publish to npm or any other registry unless you turn that on.

The version also follows your pull request titles and labels (`feat:`, `fix:`, `feat!:`, or the labels below). SemVerge takes whichever is higher: what the pull requests say, or what actually changed for assistants.

| Label | Meaning |
| --- | --- |
| `ship:feature` | Minor release and customer-facing feature |
| `ship:fix` | Patch release and customer-facing fix |
| `ship:breaking` | Major release and breaking-change section |
| `ship:internal` | Internal-only change |
| `ship:docs` | Documentation-only change |
| `ship:skip` | Exclude the pull request from a release |
| `ship:beta`, `ship:rc`, `ship:nightly`, `ship:canary` | Use that prerelease channel |
| `ship:stable` | Explicitly promote the current prerelease to stable |

For read-only planning, fork behavior and pinning, see [docs/public-consumer.md](docs/public-consumer.md).

## Limits

- SemVerge only sees what a server tells assistants: tool names, inputs, descriptions, prompts and resources. A tool that keeps its name and inputs but starts returning something different is not caught.
- A version number only protects people who pin versions. Many people run MCP servers as `npx some-server@latest`, which always takes the newest release. For them the release notes are the warning, not the version.
- Release preparation runs in GitHub Actions. The comparison works in any CI system through the command line.

## Local CLI (source checkout only)

**The CLI is not published to npm.** The supported installation for consumers is the GitHub Action above. For local CLI development, clone and build the source:

```sh
git clone https://github.com/EvanGribar/semverge.git
cd semverge
pnpm install --frozen-lockfile
pnpm build
node lib/cli.js --help
node lib/cli.js doctor
```

To inspect a different repository, run `node /absolute/path/to/semverge/lib/cli.js doctor` from that repository's working directory. Do not use `npx semverge` until an npm CLI package is actually published and verified. The source CLI also supports planning, migrations, recovery, and evidence verification; see the [reference](docs/REFERENCE.md).

## What you can configure

- Which parts of the server to compare, and how to start or reach it ([agent interface checks](docs/agent-interface.md)).
- Version selection and prerelease channels.
- Required labels, files and tests before a release.
- Changelogs, release notes and migration guides.
- Optional publishing to package registries. It is off by default.

Release decisions are made by fixed rules, never by an AI model. AI-written release notes are optional, off by default, and can't change the version.

## Documentation

- [Agent interface checks for MCP servers](docs/agent-interface.md)
- [Public installation, permissions and security boundaries](docs/public-consumer.md)
- [Configuration, CLI, plugins and development reference](docs/REFERENCE.md)
- [Release verification](docs/verification.md) and [recovery behavior](docs/monitoring.md)
- [Supported registries and provider restrictions](docs/registries.md)
- [Historical provider proof log](docs/live-provider-proof.md)
- [Contribution guide](CONTRIBUTING.md) · [Security policy](SECURITY.md)

## Development

```sh
pnpm install
pnpm verify
```

SemVerge is an independent open-source project. Its feature list describes code paths and supported configuration; live outcomes and external adoption should be judged from accessible releases, reproducible tests, and independently inspectable evidence.
