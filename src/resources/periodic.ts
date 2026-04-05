import { Command } from "commander";
import { client } from "../lib/client.js";
import { output } from "../lib/output.js";
import { handleError } from "../lib/errors.js";

const PERIODS = "daily | weekly | monthly | quarterly | yearly";

export const periodicResource = new Command("periodic")
  .description(`Manage periodic notes (${PERIODS})`);

// ── GET ──────────────────────────────────────────────
periodicResource
  .command("get <period>")
  .description("Get the current periodic note")
  .option("--json", "Return as JSON with frontmatter and metadata")
  .addHelpText("after", `\nPeriods: ${PERIODS}\nExamples:\n  obsidian-cli periodic get daily\n  obsidian-cli periodic get weekly --json`)
  .action(async (period: string, opts) => {
    try {
      const accept = opts.json
        ? "application/vnd.olrapi.note+json"
        : "text/markdown";
      const data = await client.get(`/periodic/${period}/`, undefined, accept);
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

// ── PUT ──────────────────────────────────────────────
periodicResource
  .command("put <period>")
  .description("Overwrite the current periodic note")
  .requiredOption("--content <text>", "Markdown content to write")
  .option("--json", "Output as JSON")
  .addHelpText("after", `\nPeriods: ${PERIODS}\nExamples:\n  obsidian-cli periodic put daily --content '# Daily Note'`)
  .action(async (period: string, opts) => {
    try {
      await client.putMarkdown(`/periodic/${period}/`, opts.content);
      console.log(`${period} note updated.`);
    } catch (err) {
      handleError(err, opts.json);
    }
  });

// ── APPEND ────────────────────────────────────────────
periodicResource
  .command("append <period>")
  .description("Append content to the current periodic note (creates it if needed)")
  .requiredOption("--content <text>", "Markdown content to append")
  .option("--json", "Output as JSON")
  .addHelpText("after", `\nPeriods: ${PERIODS}\nExamples:\n  obsidian-cli periodic append daily --content '\\n- did a thing'`)
  .action(async (period: string, opts) => {
    try {
      await client.postMarkdown(`/periodic/${period}/`, opts.content);
      console.log(`Appended to ${period} note.`);
    } catch (err) {
      handleError(err, opts.json);
    }
  });

// ── PATCH ─────────────────────────────────────────────
periodicResource
  .command("patch <period>")
  .description("Insert or replace content relative to a heading, block ref, or frontmatter field")
  .requiredOption("--target <name>", "Heading, block ref (^id), or frontmatter field name")
  .requiredOption("--target-type <type>", "Type: heading | block | frontmatter")
  .requiredOption("--content <text>", "Content to insert")
  .option("--operation <op>", "Operation: append | prepend | replace (default: append)", "append")
  .option("--json", "Output as JSON")
  .addHelpText("after", `\nPeriods: ${PERIODS}\nExamples:\n  obsidian-cli periodic patch daily --target 'Tasks' --target-type heading --content '- [ ] new task'`)
  .action(async (period: string, opts) => {
    try {
      await client.patchObsidian(
        `/periodic/${period}/`,
        opts.operation,
        opts.targetType,
        opts.target,
        opts.content,
      );
      console.log(`${period} note patched.`);
    } catch (err) {
      handleError(err, opts.json);
    }
  });

// ── DELETE ────────────────────────────────────────────
periodicResource
  .command("delete <period>")
  .description("Delete the current periodic note")
  .option("--json", "Output as JSON")
  .addHelpText("after", `\nPeriods: ${PERIODS}\nExamples:\n  obsidian-cli periodic delete daily`)
  .action(async (period: string, opts) => {
    try {
      await client.delete(`/periodic/${period}/`);
      console.log(`${period} note deleted.`);
    } catch (err) {
      handleError(err, opts.json);
    }
  });
