/**
 * Sends the participant's row to the Google Form once, at the end of the
 * survey. Each column goes to the form question with the same name.
 *
 * The row waits in localStorage until a request succeeds, so a short network
 * problem or a reload does not lose it. Google Forms does not let us read the
 * response (no CORS), so a request that completes counts as delivered.
 */

import { readJson, writeJson } from "../core/storage";
import { config } from "./config";
import { COLUMNS, type Row } from "./row";
import { testFormUrl } from "./test-hooks";

const PENDING_KEY = "elm-observer-survey-pending-v3";

let pending: Row | null = readJson<Row>(PENDING_KEY);
let sending = false;

function formUrl(): string {
  return testFormUrl() ?? config.form.action;
}

/** False in development mode: the form is not set in config.ts. */
export function isConfigured(): boolean {
  if (testFormUrl() !== undefined) return true;
  return config.form.action !== "" && COLUMNS.every((column) => config.form.entries[column]);
}

/** Sends the participant's row. */
export function send(row: Row): void {
  if (!isConfigured()) {
    console.info("[survey] not sent (development mode):", row);
    return;
  }
  pending = row;
  writeJson(PENDING_KEY, pending);
  void sendPending();
}

/** Sends the waiting row; tries again later if the request fails. */
async function sendPending(): Promise<void> {
  if (sending || !pending || !isConfigured()) return;
  sending = true;
  try {
    await post(pending);
    pending = null;
    writeJson(PENDING_KEY, pending);
  } catch {
    // Offline or blocked: try again later.
  } finally {
    sending = false;
  }
}

function post(row: Row): Promise<unknown> {
  const body = new URLSearchParams();
  for (const column of COLUMNS) {
    // The form field of the question (entry.123…); the column name in tests.
    body.set(config.form.entries[column] || column, row[column]);
  }
  return fetch(formUrl(), { method: "POST", mode: "no-cors", body, keepalive: true });
}

// Try again when the network comes back, and every 15 seconds.
window.addEventListener("online", () => void sendPending());
window.setInterval(() => void sendPending(), 15000);
void sendPending(); // a row left from before a reload
