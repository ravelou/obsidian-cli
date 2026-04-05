import { Command } from "commander";
import { client } from "../lib/client.js";
import { output } from "../lib/output.js";
import { handleError } from "../lib/errors.js";
import { buildAuthHeaders } from "../lib/auth.js";
import { BASE_URL } from "../lib/config.js";

export const searchResource = new Command("search")
  .description("Search the Obsidian vault");

// ── SIMPLE ────────────────────────────────────────────
searchResource
  .command("simple <query>")
  .description("Full-text search across the vault")
  .option("--context <n>", "Number of characters of context to return", "100")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExamples:\n  obsidian-cli search simple 'meeting notes'\n  obsidian-cli search simple 'TODO' --context 200 --json")
  .action(async (query: string, opts) => {
    try {
      const data = await client.get("/search/simple/", {
        query,
        contextLength: opts.context,
      });
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

// ── DATAVIEW / JSONLOGIC ──────────────────────────────
searchResource
  .command("query <expression>")
  .description("Advanced search using Dataview DQL or JsonLogic")
  .option("--type <type>", "Query type: dataview | jsonlogic (default: dataview)", "dataview")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExamples:\n  obsidian-cli search query 'LIST FROM #project'\n  obsidian-cli search query '{\"==\": [{\"var\": \"type\"}, \"book\"]}' --type jsonlogic")
  .action(async (expression: string, opts) => {
    try {
      const contentType =
        opts.type === "jsonlogic"
          ? "application/vnd.olrapi.jsonlogic+json"
          : "application/vnd.olrapi.dataview.dql+txt";

      const res = await fetch(`${BASE_URL}/search/`, {
        method: "POST",
        headers: {
          "Content-Type": contentType,
          Accept: "application/json",
          ...buildAuthHeaders(),
        },
        body: expression,
        // @ts-ignore - Bun-specific TLS option for self-signed certs
        tls: { rejectUnauthorized: false },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: res.statusText }));
        throw new Error((err as Record<string, string>).message);
      }
      const data = await res.json();

      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });
