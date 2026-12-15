/** Types of questions and answers. */

import type { Text } from "../core/i18n";

type Option = { id: string; label: Text };

export type Question =
  /** One answer (radio buttons). */
  | { kind: "choice"; id: string; label: Text; options: Option[]; required?: boolean }
  /** Any number of answers (checkboxes). */
  | { kind: "multi"; id: string; label: Text; options: Option[]; required?: boolean }
  /** A number from min to max, with labels under both ends (and the middle). */
  | { kind: "scale"; id: string; label: Text; min: number; max: number; low: Text; high: Text; mid?: Text; required?: boolean }
  /** Free text, with an optional grey example inside the empty box. */
  | { kind: "text"; id: string; label: Text; placeholder?: Text; required?: boolean };

/** Answers by question id: an option id, a list of option ids, a number or text. */
export type Answers = Record<string, string | string[] | number | null>;
