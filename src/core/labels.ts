/**
 * Remembers the functions that write texts on a screen, so they can run
 * again when the language changes (without drawing the screen again).
 *
 *   const labels = createLabels();
 *   labels.add(() => (button.textContent = tr(T.next)));
 *   ...
 *   labels.rewrite(); // after setLang()
 */

export interface Labels {
  /** Runs the function now and again on every rewrite(). */
  add(write: () => void): void;
  rewrite(): void;
}

export function createLabels(): Labels {
  const writers: (() => void)[] = [];
  return {
    add(write) {
      write();
      writers.push(write);
    },
    rewrite() {
      for (const write of writers) write();
    },
  };
}
