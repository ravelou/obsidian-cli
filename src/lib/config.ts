import { homedir } from "os";
import { join } from "path";
import { existsSync, readFileSync } from "fs";

/** Application name (replaced during api2cli create) */
export const APP_NAME = "obsidian";

/** CLI binary name (replaced during api2cli create) */
export const APP_CLI = "obsidian-cli";

/** Path to the token file for this CLI */
export const TOKEN_PATH = join(homedir(), ".config", "tokens", `${APP_NAME}-cli.txt`);

/** Path to the persisted base URL file */
export const BASE_URL_PATH = join(homedir(), ".config", "tokens", `${APP_NAME}-cli-url.txt`);

/** Resolve base URL: env var > saved file > default */
function resolveBaseUrl(): string {
  if (process.env.OBSIDIAN_BASE_URL) return process.env.OBSIDIAN_BASE_URL;
  if (existsSync(BASE_URL_PATH)) {
    const saved = readFileSync(BASE_URL_PATH, "utf-8").trim();
    if (saved) return saved;
  }
  return "https://127.0.0.1:27124";
}

export const BASE_URL = resolveBaseUrl();

/** Auth type: bearer | api-key | basic | custom */
export const AUTH_TYPE = "bearer";

/** Auth header name (e.g. Authorization, X-Api-Key) */
export const AUTH_HEADER = "Authorization";

/** Global state for output flags (set by root command) */
export const globalFlags = {
  json: false,
  format: "text" as "text" | "json" | "csv" | "yaml",
  verbose: false,
  noColor: false,
  noHeader: false,
};
