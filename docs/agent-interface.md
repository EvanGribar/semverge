# Agent interface checks

AI agents use tools through MCP servers. A server tells agents what it offers: a list of tools with their inputs, a list of prompts, and a list of resources. When that list changes in the wrong way, agents built for the old version stop working, and they usually don't say so.

Some real examples:

- A browser automation server renamed `take_memory_snapshot` to `take_heapsnapshot` in a minor release. Saved prompts and scripts that called the old name got "tool not found".
- The same server changed `upload_file`'s `filePath` input to a list called `filePaths`, also in a minor release.
- A search tool renamed its `query` input to `search_query`. Clients kept sending `query`, the server ignored it, and searches quietly returned the wrong results.

Agents that read the tool list fresh every time can often cope. Everything else can't: saved prompts, skills, scripts, generated command-line tools, cached tool lists, and code that reads a tool's result. SemVerge catches these changes before they ship, and tells people who depend on a server when it changes under them.

## What it does

1. It starts your server (or connects to a remote one) and asks for its tools, prompts and resources. It never calls a tool.
2. It saves what it found to `agent-interface.json`. You commit this file, like a lockfile.
3. On every pull request, it compares the server with the saved file and explains each difference in plain English: what changed, who it affects, and what to do.
4. It tells you which version the change needs. A breaking change needs a major version. If the pull request doesn't say it's breaking, the check fails, so a break can't ship as a minor or patch release by accident.

## Setting it up for a server you build

Tell SemVerge how to start your server in `.semverge.yml`:

```yaml
agentInterface:
  server:
    command: node dist/index.js
```

Save what agents see today. From a SemVerge source checkout, run this in your server's repository:

```sh
node path/to/semverge/lib/cli.js interface snapshot
```

Or skip that step and let the GitHub Action do it. Run the workflow below once by hand from your repository's Actions tab: when there is no saved file yet, the Action saves `agent-interface.json` and asks you to commit it. The run's summary shows the file, ready to copy into your repository.

Then add the check to pull requests:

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

The check passes when:

- nothing changed for agents, or
- the change only adds things, or
- the change breaks agents and the pull request says so, with a `!` in the title (`feat!: rename upload input`), a `BREAKING CHANGE:` note in the description, or the `ship:breaking` label.

It also fails when `agent-interface.json` is out of date, because the saved file is how reviewers see what changed. Run `interface snapshot` again and commit the file with your change. The diff of that file shows reviewers exactly what agents will see.

## Releases follow what agents see

If you also release with SemVerge's main Action (`EvanGribar/semverge`), the release reads `agent-interface.json` at your last release tag and at the commit being released, and compares them:

- If anything would break agents, the release is major, whatever the pull request titles and labels said.
- If agents only gained things, the release is at least minor.
- If only wording changed, the release is at least a patch.
- The release notes get a "Changes for agents" section that lists every change in plain English, and each break is listed again under "Action required" and in the migration guide.

The pull request check is the early warning; the release is the backstop. A break that slipped through, for example because someone committed the new file but labelled the pull request as a fix, still gets a major version.

This needs the saved file in both places. The first release after you add `agent-interface.json` has nothing to compare against, so it follows the pull request titles and labels as usual. If the file at the last release tag can't be read, SemVerge skips the comparison and says so in the log, because a file that was already released can't be fixed. If the current file can't be read, the release stops until you fix it.


## Watching a server you depend on

If your agents use someone else's MCP server, take a picture of it and check it every day:

```yaml
name: Watch the MCP servers we use

on:
  schedule:
    - cron: "0 7 * * *"
  workflow_dispatch:

permissions:
  contents: read

jobs:
  watch:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: EvanGribar/semverge/agent-interface@main
        with:
          url: https://mcp.example.com/mcp
          file: watched/example-server.json
```

The first run saves what the server shows today and puts the file in the run's summary. Add it to your repository as `watched/example-server.json`. After that, the job fails when the server changes in a way that would break your agents, and its summary lists each change. GitHub emails you when a scheduled job fails. Use `fail-on: changes` to hear about every change, not just breaking ones.

When you've updated your agents, delete the saved file and run the workflow again to save the new version.

For a server that needs a key, put the key in a repository secret and reference it as a header in `.semverge.yml`. SemVerge fills in `${NAME}` from the job's environment and never writes it to the saved file or the report:

```yaml
agentInterface:
  file: watched/example-server.json
  server:
    url: https://mcp.example.com/mcp
    headers:
      Authorization: "Bearer ${EXAMPLE_TOKEN}"
```

```yaml
      - uses: EvanGribar/semverge/agent-interface@main
        env:
          EXAMPLE_TOKEN: ${{ secrets.EXAMPLE_TOKEN }}
```

## What counts as breaking

| Change | Effect on agents | Version |
| --- | --- | --- |
| A tool, prompt or resource is removed | Calls to it fail | major |
| An input is removed or renamed | Old calls are rejected, or the value is silently ignored | major |
| A new required input, or an input becomes required | Old calls don't send it and are rejected | major |
| An input takes a different kind of value, or fewer choices | Old values are rejected | major |
| A result field is removed, changes type, or may now be missing | Code reading the result breaks | major |
| A result field can return new choices | Code that expects the old choices may not handle them | major |
| A tool that only read data can now change things, or a safe tool becomes destructive | Clients that ran it without asking may now run it unsafely | major |
| A resource returns a different file type | Readers may not understand it | major |
| A new tool, prompt, resource, optional input or result field | Nothing breaks; agents can use it | minor |
| An input accepts more kinds of values or more choices | Nothing breaks | minor |
| A description, title or default value changes | Nothing breaks, but models choose tools by reading descriptions, so behavior can shift | patch |

When a tool or input disappears and a similar one appears, the report says it looks like a rename.

SemVerge doesn't yet compare limits inside a value, such as a minimum number, a maximum length or a text pattern, so tightening one of those won't show up.

## Ignoring parts of the interface

To compare only some parts, list the ones to skip:

```yaml
agentInterface:
  ignore: [resources, resourceTemplates]
```

The parts are `tools`, `prompts`, `resources`, `resourceTemplates` and `instructions`.

## Keeping the registry version in step

If you publish your server to the MCP Registry, its `server.json` has its own version. Let SemVerge update it with every release, so the registry, your package and your tags agree:

```yaml
versionFiles:
  - path: server.json
    format: json
    property: version
  - path: server.json
    format: json
    property: packages[0].version
```

## Command line

The CLI is available from a source checkout (see the main README).

```text
semverge interface snapshot   Save what agents see right now to agent-interface.json
semverge interface check      Compare what the server shows now with the saved file
semverge interface diff A B   Compare two saved files without starting a server
```

Options: `--command "<how to start the server>"`, `--url <address>`, `--from <tools/list JSON file>`, `--file <path>`, `--against <path>`, `--current <version>`, `--config <path>`, `--json`, `--markdown`.

`check` exits with 1 when something would break agents, so it works in any CI system.

SemVerge's own MCP server has a `check_agent_interface` tool. After a coding agent changes your server and runs `interface snapshot`, the tool tells it, in plain words, whether the change since the last commit will break other agents. Like SemVerge's other MCP tools, it never starts a server or runs a configured command.

## Action reference

Use `EvanGribar/semverge/agent-interface` with a tag or a full commit SHA.

Inputs:

| Input | Default | Meaning |
| --- | --- | --- |
| `command` | from `.semverge.yml` | How to start a local server |
| `url` | from `.semverge.yml` | Address of a remote server (Streamable HTTP) |
| `from` | | Read a saved `tools/list` JSON file instead of starting a server |
| `file` | `agent-interface.json` | The saved file to compare with |
| `config` | `.semverge.yml` | SemVerge configuration file |
| `fail-on` | `breaking` | `breaking`, `changes` (any undeclared feature or break) or `never` (report only) |

Outputs: `status` (`pass` or `fail`), `required-bump` (`none`, `patch`, `minor` or `major`), `breaking-changes` (a count), `headline` (one sentence) and `saved-file-created`.

## Safety

- SemVerge only asks for lists. It never calls a tool, reads a resource's contents or runs a prompt.
- On pull requests it starts the pull request's own server code, so it runs on `pull_request` only. It refuses to run on `pull_request_target`, where that code would see your repository's secrets.
- Header values come from environment variables. They are never written to the saved file, the report or the logs.
- The saved file drops the server's own version number and private `_meta` fields, so it only changes when agents would see a difference.
