/**
 * The experimental design: a crossover (AB/BA) with two measured tasks.
 *
 * Everyone first does an unmeasured demo (the counter, with the tour),
 * where both tools can be switched. Then two measured tasks in a fixed
 * order, each with one given tool:
 *
 *   group 1: task 1 (shop) console      → task 2 (form) ElmObserver
 *   group 2: task 1 (shop) ElmObserver  → task 2 (form) console
 *
 * The group is random; ?g=1 or ?g=2 in the link chooses it.
 */

import type { TaskId } from "../tasks/tasks";

/** "logs" = console output (Debug.log), "observer" = ElmObserver. */
export type Tool = "logs" | "observer";
export type Group = 1 | 2;

export const DEMO_TASK: TaskId = "counter";
export const MEASURED_TASKS: TaskId[] = ["cart", "form"];

/** The screens of the survey, in order. A task's position: 0 = demo, 1 and 2 = measured tasks. */
export type Step =
  | { kind: "welcome" }
  | { kind: "background" }
  | { kind: "task"; taskId: TaskId; position: number }
  | { kind: "final" }
  | { kind: "results" };

export function buildSteps(): Step[] {
  const measured: Step[] = MEASURED_TASKS.map((taskId, index) => ({ kind: "task", taskId, position: index + 1 }));
  return [
    { kind: "welcome" },
    { kind: "background" },
    { kind: "task", taskId: DEMO_TASK, position: 0 },
    ...measured,
    { kind: "final" },
    { kind: "results" },
  ];
}

/** The tool of a measured task; null for the demo, where both tools are free. */
export function taskTool(group: Group, position: number): Tool | null {
  if (position === 0) return null;
  if (group === 1) return position === 1 ? "logs" : "observer";
  return position === 1 ? "observer" : "logs";
}

export function parseGroup(value: string | null): Group | null {
  if (value === "1") return 1;
  if (value === "2") return 2;
  return null;
}

export function randomGroup(): Group {
  const values = new Uint32Array(1);
  crypto.getRandomValues(values);
  return values[0] % 2 === 0 ? 1 : 2;
}
