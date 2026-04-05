import { Command } from "commander";
import { writeFileSync, mkdirSync, existsSync, unlinkSync } from "fs";
import { dirname } from "path";
import { BASE_URL, BASE_URL_PATH } from "../lib/config.js";
import { log } from "../lib/logger.js";

export const configCommand = new Command("config").description("Manage CLI configuration");

configCommand
  .command("set-url")
  .description("Set the Obsidian REST API base URL")
  .argument("<url>", "Base URL (e.g. https://127.0.0.1:27124 or http://127.0.0.1:27123)")
  .addHelpText("after", "\nExamples:\n  obsidian-cli config set-url https://127.0.0.1:27124\n  obsidian-cli config set-url http://127.0.0.1:27123")
  .action((url: string) => {
    const dir = dirname(BASE_URL_PATH);
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    writeFileSync(BASE_URL_PATH, url.trim(), { mode: 0o600 });
    log.success(`Base URL saved: ${url}`);
    log.info("Restart obsidian-cli for the change to take effect.");
  });

configCommand
  .command("show")
  .description("Show current configuration")
  .addHelpText("after", "\nExample:\n  obsidian-cli config show")
  .action(() => {
    const source = process.env.OBSIDIAN_BASE_URL
      ? "env var (OBSIDIAN_BASE_URL)"
      : existsSync(BASE_URL_PATH)
        ? BASE_URL_PATH
        : "default";
    console.log(`base-url  ${BASE_URL}  (${source})`);
  });

configCommand
  .command("reset-url")
  .description("Remove saved base URL and revert to default")
  .addHelpText("after", "\nExample:\n  obsidian-cli config reset-url")
  .action(() => {
    if (existsSync(BASE_URL_PATH)) {
      unlinkSync(BASE_URL_PATH);
      log.success("Base URL reset to default (https://127.0.0.1:27124)");
    } else {
      log.warn("No saved URL to reset.");
    }
  });
