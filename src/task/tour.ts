/**
 * A guided tour: darkens the page except one part, and shows a short text
 * next to it. Four dark boxes ("shades") around the part block the rest of
 * the page; the part itself stays clickable. Targets are functions, so a
 * step can point at something inside the app iframe or inside ElmObserver.
 */

import { h, rich } from "../core/dom";
import { tr } from "../core/i18n";
import { T } from "../texts";

export interface TourStep {
  /** The part to highlight, in page coordinates; null darkens everything. */
  target: () => DOMRect | null;
  /** A function, so the text follows a change of the language. */
  text: () => string;
  /** Runs when the step is shown (e.g. switch the tool). */
  before?: () => void;
  /** Next stays disabled until this returns true. */
  ready?: () => boolean;
}

export interface TourResult {
  completed: boolean;
  seen: number;
  ms: number;
}

/** Space around the highlighted part. */
const PADDING = 6;
/** Space between the part and the text bubble, and to the window edge. */
const GAP = 12;

export interface Tour {
  stop(): void;
  /** Writes the texts again in the current language. */
  relabel(): void;
}

/** Shows the tour; calls onEnd when it is finished or skipped. */
export function runTour(steps: TourStep[], onEnd: (result: TourResult) => void): Tour {
  const started = performance.now();
  let index = 0;
  let seen = 1;
  let ended = false;

  const shades = [0, 1, 2, 3].map(() => h("div", { class: "tour-shade" }));
  const ring = h("div", { class: "tour-ring" });
  const text = h("p", { class: "tour-text" });
  const progress = h("span", { class: "tour-progress" });
  const back = h("button", { class: "secondary", attrs: { type: "button" } });
  const next = h("button", { class: "primary", attrs: { type: "button" } });
  const skip = h("button", { class: "link", attrs: { type: "button" } });
  const bubble = h("div", { class: "tour-bubble", attrs: { role: "dialog", "aria-live": "polite" } },
    text,
    h("div", { class: "tour-actions" }, progress, skip, back, next),
  );
  const layer = h("div", { class: "tour" }, ...shades, ring, bubble);
  document.body.append(layer);

  back.addEventListener("click", () => go(index - 1));
  next.addEventListener("click", () => (index === steps.length - 1 ? end(true) : go(index + 1)));
  skip.addEventListener("click", () => end(false));
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape") end(false);
  };
  document.addEventListener("keydown", onKey);

  function go(target: number) {
    if (target < 0 || target >= steps.length) return;
    index = target;
    seen = Math.max(seen, index + 1);
    steps[index].before?.();
    writeTexts();
    progress.textContent = `${index + 1} / ${steps.length}`;
    back.disabled = index === 0;
    skip.hidden = index === steps.length - 1;
    // Let the step's changes (e.g. a tool switch) render before measuring.
    requestAnimationFrame(() => {
      update();
      next.focus({ preventScroll: true });
    });
  }

  function writeTexts() {
    text.replaceChildren(rich(steps[index].text()));
    back.textContent = tr(T.tourBack);
    skip.textContent = tr(T.tourSkip);
    next.textContent = tr(index === steps.length - 1 ? T.tourDone : T.tourNext);
  }

  function update() {
    if (ended) return;
    const step = steps[index];
    next.disabled = step.ready ? !step.ready() : false;
    const rect = clampToViewport(step.target());
    place(rect);
  }

  /** Puts the four shades around the hole, the ring on it, and the bubble next to it. */
  function place(rect: DOMRect | null) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const hole = rect ?? new DOMRect(vw / 2, vh / 2, 0, 0);
    const [top, bottom, left, right] = shades;
    setBox(top, 0, 0, vw, hole.top);
    setBox(bottom, 0, hole.bottom, vw, vh - hole.bottom);
    setBox(left, 0, hole.top, hole.left, hole.height);
    setBox(right, hole.right, hole.top, vw - hole.right, hole.height);
    ring.hidden = rect === null;
    setBox(ring, hole.left, hole.top, hole.width, hole.height);
    placeBubble(hole, rect === null);
  }

  /** Tries below, above, right and left of the hole; the first place that fits wins. */
  function placeBubble(hole: DOMRect, centered: boolean) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const bw = bubble.offsetWidth;
    const bh = bubble.offsetHeight;
    const clampX = (x: number) => Math.max(GAP, Math.min(vw - bw - GAP, x));
    const clampY = (y: number) => Math.max(GAP, Math.min(vh - bh - GAP, y));
    const candidates: [number, number, boolean][] = centered
      ? [[(vw - bw) / 2, (vh - bh) / 2, true]]
      : [
          [clampX(hole.left), hole.bottom + GAP, hole.bottom + GAP + bh <= vh - GAP],
          [clampX(hole.left), hole.top - GAP - bh, hole.top - GAP - bh >= GAP],
          [hole.right + GAP, clampY(hole.top), hole.right + GAP + bw <= vw - GAP],
          [hole.left - GAP - bw, clampY(hole.top), hole.left - GAP - bw >= GAP],
          // No room outside: inside the highlighted part, bottom right.
          [clampX(hole.right - bw - GAP), clampY(hole.bottom - bh - GAP), true],
        ];
    const [x, y] = candidates.find(([, , fits]) => fits)!;
    bubble.style.left = `${x}px`;
    bubble.style.top = `${y}px`;
  }

  function end(completed: boolean) {
    if (ended) return;
    ended = true;
    window.clearInterval(timer);
    window.removeEventListener("resize", update);
    document.removeEventListener("keydown", onKey);
    layer.remove();
    onEnd({ completed, seen, ms: Math.round(performance.now() - started) });
  }

  // Targets can move (panels render, the window resizes): follow them.
  const timer = window.setInterval(update, 150);
  window.addEventListener("resize", update);
  go(0);

  return {
    stop: () => end(false),
    relabel: () => {
      if (ended) return;
      writeTexts();
      requestAnimationFrame(update);
    },
  };
}

function setBox(element: HTMLElement, left: number, top: number, width: number, height: number) {
  element.style.left = `${left}px`;
  element.style.top = `${top}px`;
  element.style.width = `${Math.max(0, width)}px`;
  element.style.height = `${Math.max(0, height)}px`;
}

function clampToViewport(rect: DOMRect | null): DOMRect | null {
  if (!rect) return null;
  const left = Math.max(0, rect.left - PADDING);
  const top = Math.max(0, rect.top - PADDING);
  const right = Math.min(window.innerWidth, rect.right + PADDING);
  const bottom = Math.min(window.innerHeight, rect.bottom + PADDING);
  if (right <= left || bottom <= top) return null;
  return new DOMRect(left, top, right - left, bottom - top);
}

/** A rectangle inside an iframe, moved to page coordinates. */
export function frameRect(frame: HTMLIFrameElement, rect: DOMRect | null): DOMRect | null {
  if (!rect) return null;
  const box = frame.getBoundingClientRect();
  return new DOMRect(box.left + rect.left, box.top + rect.top, rect.width, rect.height);
}
