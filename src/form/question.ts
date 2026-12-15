/** Draws one question as a <fieldset>. */

import { h, rich } from "../core/dom";
import { tr } from "../core/i18n";
import type { Question } from "./types";

export function renderQuestion(question: Question): HTMLElement {
  const box = h("fieldset", {
    class: `question ${question.kind}`,
    attrs: {
      "data-question": question.id,
      // A checkbox list never counts as "required" for screen readers.
      "aria-required": question.required && question.kind !== "multi" ? "true" : undefined,
    },
  }, renderLegend(question));

  switch (question.kind) {
    case "choice":
      box.append(...renderOptions(question.id, question.options, "radio"));
      break;
    case "multi":
      box.append(...renderOptions(question.id, question.options, "checkbox"));
      break;
    case "scale":
      box.append(renderScale(question));
      break;
    case "text":
      box.append(h("textarea", {
        attrs: {
          name: question.id,
          rows: 3,
          maxlength: 2000,
          placeholder: question.placeholder ? tr(question.placeholder) : undefined,
        },
      }));
      break;
  }
  return box;
}

/** The question text with a red * when it is required. An empty label has no legend. */
function renderLegend(question: Question): HTMLElement | null {
  const label = tr(question.label);
  if (!label) return null;
  const legend = h("legend", {}, rich(label));
  if (question.required) {
    legend.append(h("span", { class: "required-mark", text: " *", attrs: { "aria-hidden": "true" } }));
  }
  return legend;
}

function renderOptions(name: string, options: Extract<Question, { kind: "choice" }>["options"], type: "radio" | "checkbox"): HTMLElement[] {
  return options.map((option) =>
    h("label", { class: "option" },
      h("input", { attrs: { type, name, value: option.id } }),
      h("span", {}, rich(tr(option.label))),
    ),
  );
}

/** Numbered boxes in a row, with labels under the ends (and the middle). */
function renderScale(question: Extract<Question, { kind: "scale" }>): HTMLElement {
  const row = h("div", { class: "scale-row" });
  for (let value = question.min; value <= question.max; value += 1) {
    row.append(
      h("label", { class: "scale-point" },
        h("input", { attrs: { type: "radio", name: question.id, value } }),
        h("span", { text: String(value) }),
      ),
    );
  }

  const ends = h("div", { class: "scale-ends" },
    h("span", { text: tr(question.low) }),
    question.mid ? h("span", { text: tr(question.mid) }) : null,
    h("span", { text: tr(question.high) }),
  );

  const points = question.max - question.min + 1;
  return h("div", { class: "scale", attrs: { style: `--points: ${points}` } }, row, ends);
}
