/**
 * The console tool: a panel in the lower part of the runner page that
 * shows every console.log line (the text Debug.log prints), with a filter
 * and a Clear button like a browser console. Lines are also passed on to
 * the real browser console.
 */

export interface ConsoleUsage {
  lines: number;
  filterChanges: number;
  clears: number;
  scrolls: number;
}

export interface ConsolePanel {
  element: HTMLElement;
  setVisible(visible: boolean): void;
}

export function installConsolePanel(onUsage: (usage: ConsoleUsage) => void): ConsolePanel {
  const usage: ConsoleUsage = { lines: 0, filterChanges: 0, clears: 0, scrolls: 0 };
  const report = () => onUsage({ ...usage });

  const panel = document.createElement("div");
  panel.id = "console-panel";
  panel.innerHTML = `
    <div class="console-toolbar">
      <input class="console-filter" type="search" placeholder="Filter" aria-label="Filter console">
      <button class="console-clear" type="button">Clear</button>
      <span class="console-count"></span>
    </div>
    <div class="console-lines" role="log"></div>`;

  const lines = panel.querySelector<HTMLDivElement>(".console-lines")!;
  const filter = panel.querySelector<HTMLInputElement>(".console-filter")!;
  const count = panel.querySelector<HTMLSpanElement>(".console-count")!;

  let filterText = "";
  let shown = 0;
  let visible = true;

  const updateCount = () => {
    const total = lines.childElementCount;
    const noun = total === 1 ? "line" : "lines";
    count.textContent = filterText ? `${shown} / ${total} ${noun}` : `${total} ${noun}`;
  };

  const matches = (text: string) => !filterText || text.toLowerCase().includes(filterText);

  const originalLog = console.log.bind(console);
  console.log = (...args: unknown[]) => {
    originalLog(...args);
    // ElmObserver's own styled status lines are not output of the app.
    if (typeof args[0] === "string" && args[0].startsWith("%c") && args[0].includes("ElmObserver")) return;
    const text = args.map((arg) => (typeof arg === "string" ? arg : safeString(arg))).join(" ");
    const atBottom = !visible || lines.scrollHeight - lines.scrollTop - lines.clientHeight < 24;
    const line = document.createElement("div");
    line.className = "console-line";
    line.textContent = text;
    if (!matches(text)) line.classList.add("hidden");
    else shown += 1;
    lines.appendChild(line);
    if (atBottom) lines.scrollTop = lines.scrollHeight;
    usage.lines += 1;
    updateCount();
    report();
  };

  filter.addEventListener("input", () => {
    filterText = filter.value.trim().toLowerCase();
    shown = 0;
    for (const line of Array.from(lines.children) as HTMLElement[]) {
      const match = matches(line.textContent ?? "");
      line.classList.toggle("hidden", !match);
      if (match) shown += 1;
    }
    usage.filterChanges += 1;
    updateCount();
    report();
  });

  panel.querySelector(".console-clear")!.addEventListener("click", () => {
    lines.replaceChildren();
    shown = 0;
    usage.clears += 1;
    updateCount();
    report();
  });

  let scrollReported = 0;
  lines.addEventListener("wheel", () => {
    usage.scrolls += 1;
    // Wheel events come in bursts; report at most every half second.
    const now = performance.now();
    if (now - scrollReported > 500) {
      scrollReported = now;
      report();
    }
  }, { passive: true });

  updateCount();
  return {
    element: panel,
    setVisible(value) {
      if (value === visible) return;
      visible = value;
      panel.hidden = !value;
      // Lines added while hidden: show the newest ones.
      if (value) lines.scrollTop = lines.scrollHeight;
    },
  };
}

function safeString(value: unknown): string {
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}
