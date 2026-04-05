# obsidian-cli

CLI for the obsidian API. Made with [api2cli.dev](https://api2cli.dev).

## Install

```bash
npx api2cli install <user>/obsidian-cli
```

This clones the repo, builds the CLI, links it to your PATH, and installs the AgentSkill to your coding agents.

## Install AgentSkill only

```bash
npx skills add <user>/obsidian-cli
```

## Usage

```bash
obsidian-cli auth set "your-token"
obsidian-cli auth test
obsidian-cli --help
```

## Resources

Run `obsidian-cli --help` to see available resources.

## Global Flags

All commands support: `--json`, `--format <text|json|csv|yaml>`, `--verbose`, `--no-color`, `--no-header`
