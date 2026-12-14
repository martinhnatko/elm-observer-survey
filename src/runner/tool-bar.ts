/**
 * The bar between the app and the tool: "DEBUGGING TOOL" and the switch
 * (ElmObserver | Console). In a measured task (locked) it shows only the
 * name of the given tool.
 */

import { tr } from "../core/i18n";
import type { Tool } from "../survey/design";
import { T, toolName } from "../texts";

export interface ToolBar {
  element: HTMLElement;
  /** The switch (or the locked name); the tour points at it. */
  switchElement: HTMLElement;
  /** Marks the active tool. */
  showActive(tool: Tool): void;
  /** Writes the texts again (after a language change). */
  writeLabels(): void;
}

export function createToolBar(locked: boolean, initialTool: Tool): ToolBar {
  let active = initialTool;

  const element = document.createElement("div");
  element.id = "tool-bar";
  const heading = document.createElement("span");
  heading.className = "tool-bar-title";

  const switchElement = document.createElement("div");
  switchElement.className = "tool-switch";
  switchElement.setAttribute("role", "group");

  const lockedName = document.createElement("span");
  const buttons = new Map<Tool, HTMLButtonElement>();
  if (locked) {
    switchElement.classList.add("locked");
    switchElement.append(lockedName);
  } else {
    for (const tool of ["observer", "logs"] as Tool[]) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.tool = tool; // runner/main.ts handles the clicks
      buttons.set(tool, button);
      switchElement.append(button);
    }
  }
  element.append(heading, switchElement);

  function writeLabels() {
    heading.textContent = tr(T.paneTool);
    switchElement.setAttribute("aria-label", tr(T.paneTool));
    lockedName.textContent = toolLabel(active);
    for (const [tool, button] of buttons) button.textContent = toolLabel(tool);
  }
  writeLabels();

  return {
    element,
    switchElement,
    showActive(tool) {
      active = tool;
      for (const [buttonTool, button] of buttons) button.setAttribute("aria-pressed", String(buttonTool === tool));
    },
    writeLabels,
  };
}

/** "ElmObserver" or "Console (Debug.log)". */
function toolLabel(tool: Tool): string {
  return tool === "logs" ? `${tr(toolName.logs)} (Debug.log)` : tr(toolName.observer);
}
