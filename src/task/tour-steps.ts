/**
 * The steps of the guided tour on the task screen. In the demo it shows
 * both tools; in a measured task only that task's tool.
 */

import { tr } from "../core/i18n";
import type { Tool } from "../survey/design";
import { T } from "../texts";
import type { AppPane } from "./app-pane";
import type { TourStep } from "./tour";

export interface TourParts {
  guide: HTMLElement;
  code: HTMLElement;
  app: AppPane;
  startButton: HTMLElement;
  /** The fixed tool of a measured task; null in the demo. */
  tool: Tool | null;
}

/** replaying = opened again with the "?" button (the task is already running). */
export function buildTourSteps(parts: TourParts, replaying: boolean): TourStep[] {
  const { app } = parts;
  const rectOf = (element: HTMLElement) => () => element.getBoundingClientRect();
  const setTool = (tool: Tool) => () => app.runner()?.setTool(tool, "survey");

  // So that the tools show real messages, the tour clicks "+" twice in the counter (if nobody did).
  const sendDemoMessages = () => {
    if ((app.runner()?.messageCount() ?? 0) >= 2) return;
    const buttons = Array.from(app.frame.contentDocument?.querySelectorAll<HTMLButtonElement>(".app button") ?? []);
    const plus = buttons.find((button) => button.textContent?.trim() === "+");
    plus?.click();
    plus?.click();
  };

  // The app: its pane heading and the upper part of the iframe.
  const appRect = () => {
    const heading = app.element.querySelector(".pane-header")!.getBoundingClientRect();
    const appArea = app.rect("app");
    if (!appArea) return heading;
    return new DOMRect(heading.left, heading.top, heading.width, appArea.bottom - heading.top);
  };

  const observerSteps: TourStep[] = [
    { target: () => app.rect("observerMessages"), text: () => tr(T.tourMessages), before: setTool("observer") },
    { target: () => app.rect("observerSelected"), text: () => tr(T.tourSelected), before: setTool("observer") },
    { target: () => app.rect("observerDiff"), text: () => tr(T.tourDiff), before: setTool("observer") },
  ];
  const consoleStep: TourStep = { target: () => app.rect("console"), text: () => tr(T.tourConsole), before: setTool("logs") };

  const steps: TourStep[] = [
    { target: rectOf(parts.guide), text: () => tr(T.tourGuide) },
    { target: rectOf(parts.code), text: () => tr(T.tourCode) },
    { target: appRect, text: () => tr(T.tourApp), before: replaying ? undefined : sendDemoMessages },
  ];

  if (parts.tool === null) {
    // The demo: the switch, then both tools (the tour switches them).
    const showObserver = () => {
      sendDemoMessages();
      app.runner()?.setTool("observer", "survey");
    };
    steps.push({ target: () => app.rect("toolSwitch"), text: () => tr(T.tourSwitch), before: showObserver });
    steps.push(...observerSteps, consoleStep);
  } else {
    // A measured task: only its own tool, without switching.
    steps.push({ target: () => app.rect("toolSwitch"), text: () => tr(T.tourToolLocked) });
    if (parts.tool === "observer") steps.push(...observerSteps.map((step) => ({ ...step, before: undefined })));
    else steps.push({ ...consoleStep, before: undefined });
  }

  if (!replaying) steps.push({ target: rectOf(parts.startButton), text: () => tr(T.tourStart) });
  return steps;
}
