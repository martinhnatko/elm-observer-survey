/** Reads the answers from a form and checks the required ones. */

import type { Answers, Question } from "./types";

export function readAnswers(form: HTMLFormElement, questions: Question[]): Answers {
  const answers: Answers = {};
  for (const question of questions) {
    answers[question.id] = readAnswer(form, question);
  }
  return answers;
}

function readAnswer(form: HTMLFormElement, question: Question): Answers[string] {
  const checked = (): HTMLInputElement[] =>
    Array.from(form.querySelectorAll<HTMLInputElement>(`input[name="${question.id}"]:checked`));

  switch (question.kind) {
    case "choice":
      return checked()[0]?.value ?? null;
    case "scale": {
      const value = checked()[0]?.value;
      return value === undefined ? null : Number(value);
    }
    case "multi":
      return checked().map((input) => input.value);
    case "text":
      return form.querySelector<HTMLTextAreaElement>(`textarea[name="${question.id}"]`)?.value.trim() ?? "";
  }
}

/** The required questions without an answer. */
export function missingAnswers(questions: Question[], answers: Answers): Question[] {
  return questions.filter((question) => question.required && isEmpty(answers[question.id]));
}

function isEmpty(value: Answers[string] | undefined): boolean {
  if (value === null || value === undefined || value === "") return true;
  return Array.isArray(value) && value.length === 0;
}
