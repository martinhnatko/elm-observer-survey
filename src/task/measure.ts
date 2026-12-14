/** Small calculations for the task result. */

import type { Tool } from "../survey/design";
import type { ToolLogEntry, Usage } from "./types";

/** Milliseconds spent with each tool, from the log of tool changes. */
export function timeByTool(log: ToolLogEntry[], total: number): Record<Tool, number> {
  const result: Record<Tool, number> = { observer: 0, logs: 0 };
  log.forEach((entry, index) => {
    const next = log[index + 1];
    const end = next ? next.t : total;
    result[entry.tool] += Math.max(0, Math.min(end, total) - entry.t);
  });
  return result;
}

/** Adds the counters of extra to target (used when the app restarts). */
export function addUsage(target: Usage, extra: Usage): Usage {
  for (const [key, value] of Object.entries(extra)) {
    if (typeof value === "number") target[key] = (target[key] ?? 0) + value;
  }
  return target;
}
