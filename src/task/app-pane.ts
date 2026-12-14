/**
 * The "App" pane: one iframe (runner.html) with the running app on top
 * and the debugging tool below. ElmObserver must run inside the app's
 * page, so app and tool share the iframe.
 */

import { h } from "../core/dom";
import { getLang, tr } from "../core/i18n";
import type { Labels } from "../core/labels";
import type { RunnerTarget, SurveyRunner } from "../runner/protocol";
import type { Tool } from "../survey/design";
import type { ScenarioSource } from "../tasks/source";
import { T } from "../texts";
import { createCover, createPane } from "./pane";
import { frameRect } from "./tour";

export interface AppPane {
  element: HTMLElement;
  cover: HTMLElement;
  frame: HTMLIFrameElement;
  /** The iframe's API, once it has loaded. */
  runner(): SurveyRunner | undefined;
  /** Where a part of the iframe is, in the survey page's coordinates. */
  rect(target: RunnerTarget): DOMRect | null;
  /** Loads the app again from the start, with the given tool. */
  load(tool: Tool, attempt: number): void;
}

export function createAppPane(appId: string, source: ScenarioSource, fixedTool: Tool | null, labels: Labels): AppPane {
  const frame = h("iframe", { class: "app-frame" });
  const cover = createCover();
  const pane = createPane("pane-app", frame, cover);
  labels.add(() => {
    frame.title = tr(T.paneApp);
    pane.title.textContent = tr(T.paneApp);
  });

  const runner = () => (frame.contentWindow as (Window & { surveyRunner?: SurveyRunner }) | null)?.surveyRunner;

  // runner.html?app=cart&module=LoggedCart&tool=logs&lang=sk&attempt=0[&lock=1]
  // "attempt" makes every restart a new URL; lock=1 hides the tool switch.
  function load(tool: Tool, attempt: number) {
    const params = new URLSearchParams({ app: appId, module: source.module, tool, lang: getLang(), attempt: String(attempt) });
    if (fixedTool) params.set("lock", "1");
    frame.src = `runner.html?${params}`;
  }

  return {
    element: pane.element,
    cover,
    frame,
    runner,
    rect: (target) => frameRect(frame, runner()?.rect(target) ?? null),
    load,
  };
}
