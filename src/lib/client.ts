import { buildAuthHeaders } from "./auth.js";
import { BASE_URL } from "./config.js";
import { CliError } from "./errors.js";
import { log } from "./logger.js";

const MAX_RETRIES = 3;
const RETRY_DELAYS = [1000, 2000, 4000];
const TIMEOUT_MS = 30_000;

/** HTTP methods supported by the client */
type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

/** Options for an API request */
interface RequestOptions {
  params?: Record<string, string>;
  body?: Record<string, unknown>;
  rawBody?: string;
  contentType?: string;
  accept?: string;
  extraHeaders?: Record<string, string>;
  timeout?: number;
}

/**
 * Make an authenticated API request with retry logic.
 * Retries on 429 (rate limit) and 5xx (server errors).
 */
async function request(method: Method, path: string, opts: RequestOptions = {}): Promise<unknown> {
  let url = `${BASE_URL}${path}`;

  if (opts.params) {
    const filtered = Object.fromEntries(
      Object.entries(opts.params).filter(([, v]) => v !== undefined && v !== ""),
    );
    if (Object.keys(filtered).length > 0) {
      url += `?${new URLSearchParams(filtered).toString()}`;
    }
  }

  const headers: Record<string, string> = {
    "Content-Type": opts.contentType ?? "application/json",
    Accept: opts.accept ?? "application/json",
    ...buildAuthHeaders(),
    ...opts.extraHeaders,
  };

  const fetchOpts: RequestInit & { tls?: { rejectUnauthorized: boolean } } = {
    method,
    headers,
    signal: AbortSignal.timeout(opts.timeout ?? TIMEOUT_MS),
    // Allow self-signed certificates used by Obsidian plugin
    tls: { rejectUnauthorized: false },
  };

  if (method !== "GET") {
    if (opts.rawBody !== undefined) {
      fetchOpts.body = opts.rawBody;
    } else if (opts.body) {
      fetchOpts.body = JSON.stringify(opts.body);
    }
  }

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    log.debug(`${method} ${url}${attempt > 0 ? ` (retry ${attempt})` : ""}`);

    const res = await fetch(url, fetchOpts);

    // Retry on rate limit or server error
    if ((res.status === 429 || res.status >= 500) && attempt < MAX_RETRIES) {
      const delay = RETRY_DELAYS[attempt] ?? 4000;
      log.warn(`${res.status} - retrying in ${delay / 1000}s...`);
      await Bun.sleep(delay);
      continue;
    }

    // 204 No Content - success with no body
    if (res.status === 204) return null;

    const contentType = res.headers.get("content-type") ?? "";
    const isJson = contentType.includes("application/json") || contentType.includes("+json");
    const data = isJson ? await res.json().catch(() => null) : await res.text().catch(() => null);

    if (!res.ok) {
      const msg =
        (data as Record<string, unknown>)?.message ??
        ((data as Record<string, Record<string, unknown>>)?.error?.message as string) ??
        res.statusText;
      throw new CliError(res.status, `${res.status}: ${String(msg)}`);
    }

    return data;
  }

  throw new CliError(500, "Max retries exceeded");
}

/** Typed HTTP client with convenience methods */
export const client = {
  /** GET request with optional query params */
  get(path: string, params?: Record<string, string>, accept?: string) {
    return request("GET", path, { params, accept });
  },

  /** POST request with JSON body */
  post(path: string, body?: Record<string, unknown>) {
    return request("POST", path, { body });
  },

  /** POST request with markdown body */
  postMarkdown(path: string, content: string, params?: Record<string, string>) {
    return request("POST", path, { rawBody: content, contentType: "text/markdown", params });
  },

  /** PATCH request for Obsidian: params as headers, content as markdown body */
  patchObsidian(
    path: string,
    operation: string,
    targetType: string,
    target: string,
    content: string,
  ) {
    return request("PATCH", path, {
      rawBody: content,
      contentType: "text/markdown",
      extraHeaders: {
        Operation: operation,
        "Target-Type": targetType,
        Target: encodeURIComponent(target),
      },
    });
  },

  /** PUT request with markdown body */
  putMarkdown(path: string, content: string) {
    return request("PUT", path, { rawBody: content, contentType: "text/markdown" });
  },

  /** PUT request with JSON body */
  put(path: string, body?: Record<string, unknown>) {
    return request("PUT", path, { body });
  },

  /** DELETE request */
  delete(path: string) {
    return request("DELETE", path);
  },
};
