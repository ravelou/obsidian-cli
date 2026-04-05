import { Command } from "commander";
import { client } from "../lib/client.js";
import { handleError } from "../lib/errors.js";

export const openResource = new Command("open")
  .description("Open a file in Obsidian");

// ── OPEN ──────────────────────────────────────────────
openResource
  .command("file <path>")
  .description("Open a file in the Obsidian UI (creates it if it doesn't exist)")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExamples:\n  obsidian-cli open file 'Notes/Todo.md'")
  .action(async (path: string, opts) => {
    try {
      await client.post(`/open/${encodeURIComponent(path)}`);
      console.log(`Opened: ${path}`);
    } catch (err) {
      handleError(err, opts.json);
    }
  });
