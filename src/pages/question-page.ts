/** A page with a title and questions: "About you", the difficulty rating and the final questions. */

import { h } from "../core/dom";
import { tr, type Text } from "../core/i18n";
import { renderForm, type FormOptions } from "../form/form";
import type { Answers, Question } from "../form/types";

export function renderQuestionPage(
  title: Text,
  questions: Question[],
  submitLabel: Text,
  onSubmit: (answers: Answers) => void,
  options: FormOptions = {},
): HTMLElement[] {
  return [
    h("h1", { text: tr(title) }),
    renderForm(questions, submitLabel, onSubmit, options),
  ];
}
