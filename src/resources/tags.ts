import { Command } from "commander";
import { client } from "../lib/client.js";
import { output } from "../lib/output.js";
import { handleError } from "../lib/errors.js";

export const tagsResource = new Command("tags")
  .description("Query tags in the Obsidian vault");

// ── LIST ──────────────────────────────────────────────
tagsResource
  .command("list")
  .description("List all tags with their usage count")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExamples:\n  obsidian-cli tags list\n  obsidian-cli tags list --json")
  .action(async (opts) => {
    try {
      const data = await client.get("/tags/");
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });
