---
name: obsidian
description: "Manage an Obsidian vault via CLI — vault files, active file, periodic notes, search, tags, commands. Use when user mentions 'obsidian', 'coffre', 'note', 'vault', 'daily note', or wants to read/write/search Obsidian content."
category: productivity
---

# obsidian-cli

## When To Use This Skill

Use when you need to:
- Read or write notes in an Obsidian vault
- Append content to the current daily/weekly/monthly note
- Search the vault (full-text or Dataview query)
- List files in a folder
- Patch a specific heading or frontmatter field in a note
- List or execute Obsidian commands
- Open a file in the Obsidian UI

## Capabilities

- **vault** — CRUD on any file in the vault by path
- **active** — Read/write the file currently open in Obsidian
- **periodic** — Access daily, weekly, monthly, quarterly, yearly notes
- **search** — Full-text search or Dataview DQL / JsonLogic queries
- **tags** — List all tags with usage counts
- **commands** — List and execute Obsidian commands by ID
- **open** — Open any file in the Obsidian UI

## Common Use Cases

- "Add a task to today's daily note" → `periodic append daily`
- "Find all notes mentioning X" → `search simple`
- "Read the note Journal/2026-06-20.md" → `vault get`
- "List files in 1 PROJETS/" → `vault list`
- "Query notes with tag #projet" → `search query 'LIST FROM #projet'`
- "What tags exist in the vault?" → `tags list`
- "Update the Status field in a note" → `vault patch --target-type frontmatter`

## Setup

If `obsidian-cli` is not found:
```bash
bun --version || curl -fsSL https://bun.sh/install | bash
npx api2cli bundle obsidian
npx api2cli link obsidian
```

Always use `--json` when calling commands programmatically.

## Working Rules

- Always use `--json` for agent-driven calls.
- Use `--help` if flags are unclear before guessing.
- Read before mutating — `vault get` before `vault put`.
- Obsidian must be running with the Local REST API plugin active.

## Authentication

```bash
obsidian-cli auth set "<token>"
obsidian-cli auth test
```

Token stored at `~/.config/tokens/obsidian-cli.txt`.  
Find the token in Obsidian → Settings → Local REST API.

## Resources

### vault

| Action | Command | Key Flags |
|--------|---------|-----------|
| List files | `obsidian-cli vault list [path]` | `--json` |
| Read file | `obsidian-cli vault get <path>` | `--json` |
| Create/overwrite | `obsidian-cli vault put <path>` | `--content <text>` |
| Append | `obsidian-cli vault append <path>` | `--content <text>` |
| Patch section | `obsidian-cli vault patch <path>` | `--target <name>` `--target-type heading\|block\|frontmatter` `--content <text>` `--operation append\|prepend\|replace` |
| Delete | `obsidian-cli vault delete <path>` | `--json` |

### active

| Action | Command | Key Flags |
|--------|---------|-----------|
| Read | `obsidian-cli active get` | `--json` |
| Overwrite | `obsidian-cli active put` | `--content <text>` |
| Append | `obsidian-cli active append` | `--content <text>` |
| Patch | `obsidian-cli active patch` | same as vault patch |
| Delete | `obsidian-cli active delete` | |

### periodic

Periods: `daily` | `weekly` | `monthly` | `quarterly` | `yearly`

| Action | Command |
|--------|---------|
| Read | `obsidian-cli periodic get <period>` |
| Overwrite | `obsidian-cli periodic put <period> --content <text>` |
| Append | `obsidian-cli periodic append <period> --content <text>` |
| Patch | `obsidian-cli periodic patch <period> --target <name> --target-type heading --content <text>` |
| Delete | `obsidian-cli periodic delete <period>` |

### search

| Action | Command | Key Flags |
|--------|---------|-----------|
| Full-text | `obsidian-cli search simple <query>` | `--context <n>` (chars, default 100) |
| Dataview / JsonLogic | `obsidian-cli search query <expression>` | `--type dataview\|jsonlogic` |

Examples:
```bash
obsidian-cli search simple "management" --context 200 --json
obsidian-cli search query "LIST FROM #projet" --json
obsidian-cli search query '{"==": [{"var": "type"}, "Réunion"]}' --type jsonlogic --json
```

### tags

```bash
obsidian-cli tags list --json
```

### commands

```bash
obsidian-cli commands list --json
obsidian-cli commands run <commandId> --json
```

### open

```bash
obsidian-cli open file "Journal/2026-06-20.md"
```

## Output Format

```json
{ "ok": true, "data": { ... }, "meta": { "total": 42 } }
```

Error: `{ "ok": false, "error": { "message": "...", "status": 401 } }`

## Quick Reference

```bash
obsidian-cli --help
obsidian-cli <resource> --help
obsidian-cli <resource> <action> --help
```

## Global Flags

`--json` · `--format <text|json|csv|yaml>` · `--verbose` · `--no-color` · `--no-header`

Exit codes: 0 = success · 1 = API error · 2 = usage error
