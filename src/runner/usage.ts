/**
 * Counters of what the participant does in the iframe, and messages to the
 * survey page. Counters are sent shortly after a change and every second.
 */

import type { RunnerMessage, RunnerUsage } from "./protocol";

export const usage: RunnerUsage = {
  appMessages: 0,
  observerClicks: 0,
  observerKeys: 0,
  pastSelections: 0,
  branches: 0,
  consoleLines: 0,
  consoleFilterChanges: 0,
  consoleClears: 0,
  consoleScrolls: 0,
};

/** Sends a message to the survey page (the parent window). */
export function post(message: RunnerMessage): void {
  if (window.parent !== window) window.parent.postMessage(message, location.origin);
}

export function reportUsage(): void {
  post({ source: "survey-runner", type: "usage", usage: { ...usage } });
}

let reportTimer: number | undefined;

/** Reports a little later, so a burst of changes becomes one message. */
export function reportUsageSoon(): void {
  window.clearTimeout(reportTimer);
  reportTimer = window.setTimeout(reportUsage, 300);
}
