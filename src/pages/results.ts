/** The last page: thanks, the participant's own results, and a link to share. */

import { formatDuration, h, rich } from "../core/dom";
import { tr } from "../core/i18n";
import { config } from "../survey/config";
import type { TaskResult } from "../task/types";
import { TASKS } from "../tasks/tasks";
import { T, toolName } from "../texts";

export function renderResults(results: TaskResult[]): HTMLElement {
  const sorted = [...results].sort((a, b) => a.position - b.position);
  return h("main", { class: "page" },
    h("h1", { text: tr(T.resultsTitle) }),
    renderTable(sorted),
    config.revealSolutions ? renderSolutions(sorted) : null,
    h("p", { text: tr(T.share) }),
    ...renderShareButton(),
    config.feedbackUrl
      ? h("p", {}, h("a", { attrs: { href: config.feedbackUrl, target: "_blank", rel: "noopener" }, text: tr(T.feedbackLink) }))
      : null,
  );
}

/** One row per task. The demo (position 0) is grey: it was only practice. */
function renderTable(results: TaskResult[]): HTMLElement {
  const row = (result: TaskResult) => {
    const isDemo = result.position === 0;
    const title = tr(TASKS[result.taskId].title) + (isDemo ? ` (${tr(T.demoNote)})` : "");
    return h("tr", { class: isDemo ? "demo" : "" },
      h("td", { text: title }),
      h("td", { class: result.correct ? "ok" : "", text: outcomeText(result) }),
      h("td", { text: result.tool ? tr(toolName[result.tool]) : tr(T.bothTools) }),
      h("td", { class: "num", text: formatDuration(result.ms) }),
    );
  };

  return h("table", { class: "results" },
    h("thead", {}, h("tr", {},
      h("th", { text: tr(T.resultsTask) }),
      h("th", { text: tr(T.resultsOutcome) }),
      h("th", { text: tr(T.resultsTool) }),
      h("th", { class: "num", text: tr(T.resultsTime) }),
    )),
    h("tbody", {}, ...results.map(row)),
  );
}

function outcomeText(result: TaskResult): string {
  if (result.outcome === "gaveUp") return tr(T.gaveUp);
  if (result.outcome === "timeout") return tr(T.timedOut);
  return tr(result.correct ? T.correct : T.wrong);
}

/**
 * A colourful, dancing button that copies the survey link. It stops
 * dancing after a click. If copying is blocked, the link is shown instead.
 */
function renderShareButton(): HTMLElement[] {
  const fallback = h("p", { class: "muted small", attrs: { "aria-live": "polite" } });
  const button = h("button", { class: "share-link", attrs: { type: "button" }, text: tr(T.copyLink) });

  button.addEventListener("click", async () => {
    // The plain address, without ?g=, ?reset= or other parameters.
    const url = `${location.origin}${location.pathname}`;
    button.classList.add("copied");
    try {
      await navigator.clipboard.writeText(url);
      button.textContent = tr(T.linkCopied);
    } catch {
      fallback.textContent = url;
    }
  });

  return [button, fallback];
}

/** The correct lines and a short explanation (only when config.revealSolutions is true). */
function renderSolutions(results: TaskResult[]): HTMLElement {
  return h("section", { class: "solutions" },
    h("h2", { text: tr(T.solutionsTitle) }),
    ...results.map((result) => {
      const task = TASKS[result.taskId];
      return h("div", { class: "solution" },
        h("h3", { text: tr(task.title) }),
        h("p", { class: "small" }, `${tr(T.correctLines)}: ${result.bugLines.join(", ")}. `, rich(tr(task.solution))),
      );
    }),
  );
}
