# SemVerge

## In one sentence

SemVerge stops updates to an AI tool from quietly breaking the assistants that use it.

## Users

People who build MCP servers and release them from GitHub, and teams whose agents depend on MCP servers built by someone else.

## The problem

Agents, saved prompts, skills, scripts and cached tool lists are written against what an MCP server showed at one moment. Renaming a tool or an input breaks them, often without a clear error. Server authors set the version number by hand from pull request titles, so these breaks regularly ship as minor or patch releases and nobody downstream is warned.

## What SemVerge is

1. A saved picture of what a server shows agents (`agent-interface.json`), committed like a lockfile.
2. A pull request check that explains each change in plain English and fails on an undeclared break.
3. A release Action whose version number and release notes follow what actually changed for agents since the last release, whatever the pull request titles said.
4. A daily watch for teams that depend on someone else's server.

## What sets it apart

Several tools now detect MCP schema drift or gate pull requests on it. Detection alone is easy: a coding agent can diff two JSON files in seconds. What SemVerge adds is the release: it keeps a baseline per release and makes the version and the notes honest on every release, automatically. Rust has this with release-plz and cargo-semver-checks. MCP servers did not.

## Not in scope

- Monitoring, dashboards, incidents or hosted services.
- Calling tools or judging what they return. SemVerge only reads the lists a server publishes.
- Publishing to npm or other registries by default. The code exists but is off unless configured.

## Principles

- Release decisions come from fixed rules, never from an AI model.
- Plain English first. Every change says who it affects and what to do.
- Never run configured commands from MCP tools. Never call a server's tools.
- Fail closed when the current release can't be checked.
