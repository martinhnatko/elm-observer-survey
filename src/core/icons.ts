/** Icons from Lucide (https://lucide.dev, ISC license). Only the ones we use are bundled. */

import {
  Check,
  CircleQuestionMark,
  Clock,
  createElement,
  Eye,
  Flag,
  GraduationCap,
  ListChecks,
  Moon,
  RotateCcw,
  SquareTerminal,
  Sun,
  VenetianMask,
  type IconNode,
} from "lucide";

const ICONS = {
  check: Check,
  clock: Clock,
  tasks: ListChecks,
  moon: Moon,
  sun: Sun,
  anonymous: VenetianMask,
  help: CircleQuestionMark,
  restart: RotateCcw,
  giveUp: Flag,
  observer: Eye,
  logs: SquareTerminal,
  tutorial: GraduationCap,
};

export type IconName = keyof typeof ICONS;

/** An inline SVG icon; screen readers skip it. */
export function icon(name: IconName, size = 16): SVGElement {
  const node: IconNode = ICONS[name];
  return createElement(node, { width: size, height: size, "aria-hidden": "true", class: "icon" });
}
