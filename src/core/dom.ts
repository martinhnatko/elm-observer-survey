/** Small helpers for building the page without a framework. */

type Child = Node | string | number | null | undefined | false;

interface Props {
  class?: string;
  text?: string;
  /** Raw HTML; use only for HTML we made ourselves (e.g. highlighted code). */
  html?: string;
  attrs?: Record<string, string | number | boolean | undefined>;
  on?: Partial<{ [K in keyof HTMLElementEventMap]: (event: HTMLElementEventMap[K]) => void }>;
}

/**
 * Creates an element, e.g. h("button", { class: "primary", text: "OK" }).
 * Children that are null, undefined or false are skipped.
 */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Props = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (props.class) element.className = props.class;
  if (props.text !== undefined) element.textContent = props.text;
  if (props.html !== undefined) element.innerHTML = props.html;

  for (const [name, value] of Object.entries(props.attrs ?? {})) {
    if (value === undefined || value === false) continue;
    element.setAttribute(name, value === true ? "" : String(value));
  }

  for (const [name, handler] of Object.entries(props.on ?? {})) {
    element.addEventListener(name, handler as EventListener);
  }

  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    element.append(child instanceof Node ? child : String(child));
  }
  return element;
}

/** Text with `code`, **bold** and *italic* marks (no other markup). */
export function rich(text: string): DocumentFragment {
  const fragment = document.createDocumentFragment();
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/);

  for (const part of parts) {
    if (isWrapped(part, "`")) fragment.append(h("code", { text: part.slice(1, -1) }));
    else if (isWrapped(part, "**")) fragment.append(h("strong", { text: part.slice(2, -2) }));
    else if (isWrapped(part, "*")) fragment.append(h("em", { text: part.slice(1, -1) }));
    else if (part) fragment.append(part);
  }
  return fragment;
}

function isWrapped(text: string, mark: string): boolean {
  return text.length > mark.length * 2 && text.startsWith(mark) && text.endsWith(mark);
}

/** 151000 → "2:31". */
export function formatDuration(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms)) return "–";
  const seconds = Math.round(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}
