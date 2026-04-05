import { Command } from "commander";
import { client } from "../lib/client.js";
import { output } from "../lib/output.js";
import { handleError } from "../lib/errors.js";

export const vaultResource = new Command("vault")
  .description("Manage files in the Obsidian vault");

// ── LIST ──────────────────────────────────────────────
vaultResource
  .command("list [path]")
  .description("List files in the vault (or in a directory)")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExamples:\n  obsidian-cli vault list\n  obsidian-cli vault list 'Notes/'")
  .action(async (path: string | undefined, opts) => {
    try {
      const endpoint = path ? `/vault/${encodeURIComponent(path)}` : "/vault/";
      const data = await client.get(endpoint);
      const files = (data as Record<string, unknown>)?.files ?? data;
      output(files, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

// ── GET ──────────────────────────────────────────────
vaultResource
  .command("get <path>")
  .description("Get the content of a file")
  .option("--json", "Return as JSON with frontmatter and metadata")
  .addHelpText("after", "\nExamples:\n  obsidian-cli vault get 'Notes/Todo.md'\n  obsidian-cli vault get 'Notes/Todo.md' --json")
  .action(async (path: string, opts) => {
    try {
      const accept = opts.json
        ? "application/vnd.olrapi.note+json"
        : "text/markdown";
      const data = await client.get(`/vault/${encodeURIComponent(path)}`, undefined, accept);
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

// ── CREATE / OVERWRITE ────────────────────────────────
vaultResource
  .command("put <path>")
  .description("Create or overwrite a file with the given content")
  .requiredOption("--content <text>", "Markdown content to write")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExamples:\n  obsidian-cli vault put 'Notes/New.md' --content '# Hello'")
  .action(async (path: string, opts) => {
    try {
      await client.putMarkdown(`/vault/${encodeURIComponent(path)}`, opts.content);
      console.log(`Saved: ${path}`);
    } catch (err) {
      handleError(err, opts.json);
    }
  });

// ── APPEND ────────────────────────────────────────────
vaultResource
  .command("append <path>")
  .description("Append content to a file")
  .requiredOption("--content <text>", "Markdown content to append")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExamples:\n  obsidian-cli vault append 'Notes/Log.md' --content '\\n- new item'")
  .action(async (path: string, opts) => {
    try {
      await client.postMarkdown(`/vault/${encodeURIComponent(path)}`, opts.content);
      console.log(`Appended to: ${path}`);
    } catch (err) {
      handleError(err, opts.json);
    }
  });

// ── PATCH ─────────────────────────────────────────────
vaultResource
  .command("patch <path>")
  .description("Insert or replace content relative to a heading, block ref, or frontmatter field")
  .requiredOption("--target <name>", "Heading, block ref (^id), or frontmatter field name")
  .requiredOption("--target-type <type>", "Type: heading | block | frontmatter")
  .requiredOption("--content <text>", "Content to insert")
  .option("--operation <op>", "Operation: append | prepend | replace (default: append)", "append")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExamples:\n  obsidian-cli vault patch 'Notes/Todo.md' --target 'Tasks' --target-type heading --content '- [ ] new task' --operation append")
  .action(async (path: string, opts) => {
    try {
      await client.patchObsidian(
        `/vault/${encodeURIComponent(path)}`,
        opts.operation,
        opts.targetType,
        opts.target,
        opts.content,
      );
      console.log(`Patched: ${path}`);
    } catch (err) {
      handleError(err, opts.json);
    }
  });

// ── DELETE ────────────────────────────────────────────
vaultResource
  .command("delete <path>")
  .description("Delete a file from the vault")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExamples:\n  obsidian-cli vault delete 'Notes/Old.md'")
  .action(async (path: string, opts) => {
    try {
      await client.delete(`/vault/${encodeURIComponent(path)}`);
      console.log(`Deleted: ${path}`);
    } catch (err) {
      handleError(err, opts.json);
    }
  });
