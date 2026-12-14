/** Types of the task screen and of the result it records. */

import type { Tool } from "../survey/design";
import type { ToolChangeBy } from "../runner/protocol";
import type { TaskDef, TaskId } from "../tasks/tasks";
import type { TourResult } from "./tour";

export type Outcome = "answered" | "gaveUp" | "timeout";

/** Usage counters by name (see RunnerUsage). */
export type Usage = Record<string, number>;

/** One entry per tool change during a task. */
export interface ToolLogEntry {
  /** Milliseconds since the task started. */
  t: number;
  tool: Tool;
  by: "start" | ToolChangeBy;
}

/** Everything recorded about one task. */
export interface TaskResult {
  taskId: TaskId;
  /** 0 = demo, 1 and 2 = measured tasks. */
  position: number;
  /** The fixed tool of a measured task; null in the demo. */
  tool: Tool | null;
  startTool: Tool;
  startedAt: string;
  /** True when a reload interrupted the task and it started again. */
  resumed: boolean;
  /** The confirmed line (null after giving up or a timeout). */
  line: number | null;
  correct: boolean;
  ms: number;
  outcome: Outcome;
  selectionChanges: number;
  bugLines: number[];
  toolLog: ToolLogEntry[];
  msByTool: Record<Tool, number>;
  toolAtAnswer: Tool;
  switches: number;
  tourReplays: number;
  restarts: number;
  usage: Usage;
  timeLimitMs: number;
  viewport: { width: number; height: number };
}

export interface TaskOptions {
  task: TaskDef;
  position: number;
  /** Shown in the task bar, e.g. "Demo" or "Task 1" (in the current language). */
  label: () => string;
  /** The fixed tool; null lets the participant switch (demo). */
  tool: Tool | null;
  timeLimitMs: number;
  /** True when a reload interrupted this task. */
  resumed: boolean;
  /** Show the tour before the task can start. */
  tour: boolean;
  onTourEnd(result: TourResult): void;
  onFinished(result: TaskResult): void;
}

/** What the survey can do with a task screen it has shown. */
export interface TaskScreen {
  /** Stops timers and listeners (when the survey leaves the screen). */
  cleanup(): void;
  /** Writes all texts again in the current language; the task keeps running. */
  relabel(): void;
}
