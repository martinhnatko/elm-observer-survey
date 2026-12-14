/** A form with questions and a submit button. */

import { h } from "../core/dom";
import { tr, type Text } from "../core/i18n";
import { T } from "../texts";
import { missingAnswers, readAnswers } from "./answers";
import { renderQuestion } from "./question";
import type { Answers, Question } from "./types";

export interface FormOptions {
  /** Keep the submit button disabled until all required questions are answered. */
  lockUntilAnswered?: boolean;
}

/**
 * Draws the questions. On submit, calls onSubmit with the answers, or
 * marks the required questions that are still empty.
 */
export function renderForm(
  questions: Question[],
  submitLabel: Text,
  onSubmit: (answers: Answers) => void,
  options: FormOptions = {},
): HTMLFormElement {
  const form = h("form", { class: "questions", attrs: { novalidate: true } });
  const error = h("p", { class: "form-error", attrs: { role: "alert" } });
  const submit = h("button", { class: "primary", attrs: { type: "submit" }, text: tr(submitLabel) });

  form.append(...questions.map(renderQuestion), error, submit);

  if (options.lockUntilAnswered) {
    const updateButton = () => {
      submit.disabled = missingAnswers(questions, readAnswers(form, questions)).length > 0;
    };
    form.addEventListener("input", updateButton);
    form.addEventListener("change", updateButton);
    updateButton();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const answers = readAnswers(form, questions);
    const missing = missingAnswers(questions, answers);

    form.querySelectorAll(".question.missing").forEach((box) => box.classList.remove("missing"));
    if (missing.length > 0) {
      for (const question of missing) {
        form.querySelector(`[data-question="${question.id}"]`)?.classList.add("missing");
      }
      error.textContent = tr(T.required);
      form.querySelector(".question.missing")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    error.textContent = "";
    onSubmit(answers);
  });

  return form;
}
