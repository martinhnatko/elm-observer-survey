/**
 * Sends records to a Google Form: one form response per record, with the
 * fields session, step, payload (JSON) and version.
 *
 * Records wait in an outbox in localStorage until a request succeeds, so a
 * short network problem or a reload does not lose them. Google Forms does
 * not let us read the response (no CORS), so a request that completes
 * counts as delivered.
 */

import { readJson, writeJson } from "../core/storage";
import { config } from "./config";
import { testFormUrl } from "./test-hooks";

interface SurveyRecord {
  id: string;
  session: string;
  step: string;
  payload: unknown;
  version: string;
  sentAt: string;
}

const OUTBOX_KEY = "elm-observer-survey-outbox-v1";

let outbox: SurveyRecord[] = readOutbox();
let sending = false;

function formUrl(): string {
  return testFormUrl() ?? config.form.action;
}

/** False in development mode: no form is set in config.ts. */
export function isConfigured(): boolean {
  if (testFormUrl() !== undefined) return true;
  return config.form.action !== "" && Object.values(config.form.entries).every(Boolean);
}

/** Queues one record and tries to send it. */
export function send(session: string, step: string, payload: unknown): void {
  const record: SurveyRecord = {
    id: crypto.randomUUID(),
    session,
    step,
    payload,
    version: config.surveyVersion,
    sentAt: new Date().toISOString(),
  };
  if (!isConfigured()) {
    console.info("[survey] not sent (development mode):", record);
    return;
  }
  outbox.push(record);
  saveOutbox();
  void sendWaiting();
}

/** Sends the waiting records one by one; stops at the first failure. */
async function sendWaiting(): Promise<void> {
  if (sending || !isConfigured()) return;
  sending = true;
  try {
    while (outbox.length > 0) {
      const record = outbox[0];
      try {
        await post(record);
      } catch {
        return; // Offline or blocked: try again later.
      }
      outbox = outbox.filter((r) => r.id !== record.id);
      saveOutbox();
    }
  } finally {
    sending = false;
  }
}

function post(record: SurveyRecord): Promise<unknown> {
  const entries = config.form.entries;
  const payload = { ...asObject(record.payload), _sentAt: record.sentAt, _id: record.id };
  const body = new URLSearchParams();
  body.set(entries.session || "session", record.session);
  body.set(entries.step || "step", record.step);
  body.set(entries.payload || "payload", JSON.stringify(payload));
  body.set(entries.version || "version", record.version);
  return fetch(formUrl(), { method: "POST", mode: "no-cors", body, keepalive: true });
}

function asObject(payload: unknown): Record<string, unknown> {
  const isObject = payload !== null && typeof payload === "object" && !Array.isArray(payload);
  return isObject ? (payload as Record<string, unknown>) : { value: payload };
}

function readOutbox(): SurveyRecord[] {
  const saved = readJson<SurveyRecord[]>(OUTBOX_KEY);
  return Array.isArray(saved) ? saved : [];
}

function saveOutbox(): void {
  writeJson(OUTBOX_KEY, outbox);
}

// Try again when the network comes back, and every 15 seconds.
window.addEventListener("online", () => void sendWaiting());
window.setInterval(() => void sendWaiting(), 15000);
