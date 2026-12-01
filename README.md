# SemVerge

**Release automation for Node.js repositories on GitHub.**

SemVerge is a GitHub Action for planning and publishing releases, with a CLI available to developers building from source. It reads changes, selects semantic versions, prepares a release pull request, checks configured readiness requirements, and generates release notes. Publishing happens through explicitly permissioned workflows.

The initial use case is Node.js projects using GitHub and npm or pnpm. Other package managers, registries, monorepos, and release channels have additional configuration and provider-dependent verification.

Coding agents can use the same deterministic engine as the CLI through the [local MCP server](docs/agent-first.md). It can analyze a checkout, preview a version, report local blockers, and inspect recorded release transactions.

## Catch changes that break AI agents

AI agents use tools through MCP servers. When a server renames a tool, drops an option or changes what a tool returns, agents that relied on the old version stop working, often without an error. Saved prompts, skills, scripts and cached tool lists keep calling the old names, and nobody notices until something quietly goes wrong.

SemVerge reads what an MCP server shows agents (its tools, prompts and resources), saves it to a file in your repository, and tells you in plain English what changed:

```text
2 changes will break agents that use the current version.

Will break existing agents (2)
  - Tool "take_memory_snapshot": The tool was removed. Agents, saved prompts and
    scripts that call it will get "tool not found". It looks like it was renamed
    to "take_heapsnapshot".
  - Tool "upload_file": Input "filePath" was removed. Every call written for the
    old version sends it, so those calls will be rejected or the value will be
    ignored. It looks like it was renamed to "filePaths".

New for agents (1)
  - Tool "navigate": New optional input "timeout". Existing calls keep working.

Version needed: major (1.7.0 to 2.0.0)
```

It works from both sides:

- **If you build an MCP server:** a pull request check fails when a change would break agents and the pull request does not say so. Mark the change as breaking (`feat!:` or the `ship:breaking` label) and the next release gets a major version, so people who depend on you are warned.
- **If you depend on someone else's server:** save what it looks like today, then run a daily check that tells you when it changes, before your agents find out the hard way.

SemVerge only asks the server for its lists. It never calls a tool. See [Agent interface checks](docs/agent-interface.md) for setup.

## Local and hosted product

SemVerge connects release readiness with what a release means to the people using the product. The experimental Cloud app presents published versions, technical changes, customer impact, and changelog history. Assistants can read Cloud's repository evidence through its MCP endpoint and the SemVerge plugin.

The release Action remains open source and is the supported GitHub installation path. Cloud's public demo reads SemVerge's public release data. Pilot team workspaces require a configured GitHub App and database. The separate experimental reliability workspace runs locally, monitors HTTP services, and lets an operator associate imported release evidence with an incident for investigation. See [Cloud setup](cloud/README.md), the [local reliability workspace](platform/README.md), and the [MCP plugin](plugins/semverge/README.md).

The next release operations milestone is the [GitHub-to-Vercel deployment provenance pilot](docs/deployment-provenance.md). It records which commit an exact deployment used when both providers can substantiate the link.

## Get started

Add one workflow file to a Node.js repository:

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
      # Required when artifacts.command, artifacts.paths, or npm publishing is enabled.
      - uses: actions/checkout@v4
        if: github.event_name == 'push' || (github.event_name == 'pull_request' && github.event.pull_request.merged == true)
        with:
          fetch-depth: 0
          ref: ${{ github.event.pull_request.merge_commit_sha || github.sha }}
      # Install the dependencies your build or publish command needs here.
      - uses: EvanGribar/semverge@v0
        # For a security-conscious pin, use a full commit SHA such as:
        # - uses: EvanGribar/semverge@c95260d02a27d3555b727388b58415f533386895
```

On pushes to `main`, SemVerge reads conventional commits and merged pull requests, calculates the next semantic version, and maintains a release pull request. When that pull request merges, it verifies the exact merge commit, runs the configured readiness checks, builds artifacts, records digests, and publishes the release only after the transaction is complete. The action's `transaction` output exposes durable state for recovery and inspection.

For a read-only external plan, use `contents: read`, `pull-requests: read`, and `dry-run: true`. For release preparation and publication, use the write permissions shown above. See [docs/public-consumer.md](docs/public-consumer.md) for the complete permission matrix, fork behavior, stable-ref policy, and external-consumer fixture.

The clearest adoption path is **Node.js + GitHub + npm/pnpm**. Additional registries, release channels, monorepo modes, and OCI workflows are available in the configuration and adapter documentation, but the core promise stays simple: make releases safer and easier to explain.

The default repository needs no configuration. SemVerge also understands product-oriented labels:

| Label | Meaning |
| --- | --- |
| `ship:feature` | Minor release and customer-facing feature |
| `ship:fix` | Patch release and customer-facing fix |
| `ship:breaking` | Major release and breaking-change section |
| `ship:internal` | Internal-only change |
| `ship:docs` | Documentation-only change |
| `ship:skip` | Exclude the pull request from a release |
| `ship:beta` | Use the beta prerelease channel |
| `ship:rc` | Use the release-candidate prerelease channel |
| `ship:nightly` | Use the nightly prerelease channel |
| `ship:canary` | Use the canary prerelease channel |
| `ship:stable` | Explicitly promote the current prerelease to stable |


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

- Version selection and prerelease channels.
- Required labels, files, and tests before publication.
- Generated changelogs, release notes, and migration guidance.
- Optional artifact publishing to supported registries.
- Recovery and post-release verification where provider evidence is accessible.

AI-generated release communication is optional and disabled by default. The release decision and evidence checks are deterministic rather than delegated to a model.

## Documentation

- [Public installation, permissions and security boundaries](docs/public-consumer.md)
- [Configuration, CLI, plugins and development reference](docs/REFERENCE.md)
- [Agent interface checks for MCP servers](docs/agent-interface.md)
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
