#!/usr/bin/env bun
import { Command } from "commander";
import { globalFlags } from "./lib/config.js";
import { authCommand } from "./commands/auth.js";
import { configCommand } from "./commands/config.js";
import { vaultResource } from "./resources/vault.js";
import { activeResource } from "./resources/active.js";
import { periodicResource } from "./resources/periodic.js";
import { searchResource } from "./resources/search.js";
import { commandsResource } from "./resources/commands.js";
import { tagsResource } from "./resources/tags.js";
import { statusResource } from "./resources/status.js";
import { openResource } from "./resources/open.js";

const program = new Command();

program
  .name("obsidian-cli")
  .description("CLI for the Obsidian Local REST API")
  .version("0.1.0")
  .option("--json", "Output as JSON", false)
  .option("--format <fmt>", "Output format: text, json, csv, yaml", "text")
  .option("--verbose", "Enable debug logging", false)
  .option("--no-color", "Disable colored output")
  .option("--no-header", "Omit table/csv headers (for piping)")
  .hook("preAction", (_thisCmd, actionCmd) => {
    const root = actionCmd.optsWithGlobals();
    globalFlags.json = root.json ?? false;
    globalFlags.format = root.format ?? "text";
    globalFlags.verbose = root.verbose ?? false;
    globalFlags.noColor = root.color === false;
    globalFlags.noHeader = root.header === false;
  });

// Built-in commands
program.addCommand(authCommand);
program.addCommand(configCommand);
program.addCommand(statusResource);

// Resources
program.addCommand(vaultResource);
program.addCommand(activeResource);
program.addCommand(periodicResource);
program.addCommand(searchResource);
program.addCommand(commandsResource);
program.addCommand(tagsResource);
program.addCommand(openResource);

program.parse();
