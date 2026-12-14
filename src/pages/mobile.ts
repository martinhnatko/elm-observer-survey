/** Phones and tablets see only a short note: the experiment needs a computer. */

import { h } from "../core/dom";
import { tr } from "../core/i18n";
import { T } from "../texts";

/** A mobile browser, or a touch screen without a mouse. */
export function isMobile(): boolean {
  const ua = navigator.userAgent;
  const mobileBrowser = /Mobi|Android|iPhone|iPad|iPod/i.test(ua);
  // iPads say they are a Mac; a Mac has no touch screen.
  const iPadAsMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  const touchOnly = window.matchMedia?.("(hover: none) and (pointer: coarse)").matches;
  return mobileBrowser || iPadAsMac || touchOnly;
}

export function renderMobile(): HTMLElement {
  return h("main", { class: "page mobile-only" },
    h("img", { attrs: { src: "favicon.svg", alt: "" } }),
    h("h1", { text: tr(T.mobileTitle) }),
    h("p", { text: tr(T.mobileText) }),
  );
}
