import { Command } from "commander";
import { client } from "../lib/client.js";
import { output } from "../lib/output.js";
import { handleError } from "../lib/errors.js";

export const statusResource = new Command("status")
  .description("Check the Obsidian REST API server status")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExamples:\n  obsidian-cli status\n  obsidian-cli status --json")
  .action(async (opts) => {
    try {
      const data = await client.get("/");
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });
