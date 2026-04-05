import { Command } from "commander";
import { client } from "../lib/client.js";
import { output } from "../lib/output.js";
import { handleError } from "../lib/errors.js";

export const activeResource = new Command("active")
  .description("Manage the currently open file in Obsidian");

// ── GET ──────────────────────────────────────────────
activeResource
  .command("get")
  .description("Get the content of the currently open file")
  .option("--json", "Return as JSON with frontmatter and metadata")
  .addHelpText("after", "\nExamples:\n  obsidian-cli active get\n  obsidian-cli active get --json")
  .action(async (opts) => {
    try {
      const accept = opts.json
        ? "application/vnd.olrapi.note+json"
        : "text/markdown";
      const data = await client.get("/active/", undefined, accept);
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

// ── PUT ──────────────────────────────────────────────
activeResource
  .command("put")
  .description("Overwrite the currently open file")
  .requiredOption("--content <text>", "Markdown content to write")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExamples:\n  obsidian-cli active put --content '# My Note'")
  .action(async (opts) => {
    try {
      await client.putMarkdown("/active/", opts.content);
      console.log("Active file updated.");
    } catch (err) {
      handleError(err, opts.json);
    }
  });

// ── APPEND ────────────────────────────────────────────
activeResource
  .command("append")
  .description("Append content to the currently open file")
  .requiredOption("--content <text>", "Markdown content to append")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExamples:\n  obsidian-cli active append --content '\\n- new idea'")
  .action(async (opts) => {
    try {
      await client.postMarkdown("/active/", opts.content);
      console.log("Content appended.");
    } catch (err) {
      handleError(err, opts.json);
    }
  });

// ── PATCH ─────────────────────────────────────────────
activeResource
  .command("patch")
  .description("Insert or replace content relative to a heading, block ref, or frontmatter field")
  .requiredOption("--target <name>", "Heading, block ref (^id), or frontmatter field name")
  .requiredOption("--target-type <type>", "Type: heading | block | frontmatter")
  .requiredOption("--content <text>", "Content to insert")
  .option("--operation <op>", "Operation: append | prepend | replace (default: append)", "append")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExamples:\n  obsidian-cli active patch --target 'Tasks' --target-type heading --content '- [ ] new item'")
  .action(async (opts) => {
    try {
      await client.patchObsidian(
        "/active/",
        opts.operation,
        opts.targetType,
        opts.target,
        opts.content,
      );
      console.log("Active file patched.");
    } catch (err) {
      handleError(err, opts.json);
    }
  });

// ── DELETE ────────────────────────────────────────────
activeResource
  .command("delete")
  .description("Delete the currently open file")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExamples:\n  obsidian-cli active delete")
  .action(async (opts) => {
    try {
      await client.delete("/active/");
      console.log("Active file deleted.");
    } catch (err) {
      handleError(err, opts.json);
    }
  });
