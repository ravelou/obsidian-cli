import { Command } from "commander";
import { client } from "../lib/client.js";
import { output } from "../lib/output.js";
import { handleError } from "../lib/errors.js";

export const commandsResource = new Command("commands")
  .description("List and execute Obsidian commands");

// ── LIST ──────────────────────────────────────────────
commandsResource
  .command("list")
  .description("List all available Obsidian commands")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExamples:\n  obsidian-cli commands list\n  obsidian-cli commands list --json")
  .action(async (opts) => {
    try {
      const data = await client.get("/commands/");
      const commands = (data as Record<string, unknown>)?.commands ?? data;
      output(commands, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

// ── RUN ───────────────────────────────────────────────
commandsResource
  .command("run <commandId>")
  .description("Execute an Obsidian command by its ID")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExamples:\n  obsidian-cli commands run 'app:reload'\n  obsidian-cli commands run 'daily-notes'")
  .action(async (commandId: string, opts) => {
    try {
      await client.post(`/commands/${encodeURIComponent(commandId)}/`);
      console.log(`Executed: ${commandId}`);
    } catch (err) {
      handleError(err, opts.json);
    }
  });
