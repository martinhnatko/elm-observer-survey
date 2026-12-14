"""
Analyses the responses exported from the Google Form (File → Download → CSV
in the linked Google Sheet, or the CSV download of the form responses).

    python analysis/analyze.py analysis/data/responses.csv [--out analysis/out]

Outputs in --out:
    tasks.csv          one row per measured task (long format)
    participants.csv   one row per participant (background, tutorial, final answers)
    summary.md         all numbers below, readable
    results.tex        the main numbers as a LaTeX table
    times.pdf/png      each participant's time with the console and with ElmObserver

Design: crossover (AB/BA). After an unmeasured tutorial, two measured tasks
in a fixed order (1 = shop, 2 = form), each with one fixed tool:
    group 1: task 1 console, task 2 ElmObserver
    group 2: task 1 ElmObserver, task 2 console

Time to a correct answer: the time of the task if the answer is correct,
otherwise the time limit (wrong answer, given up and timeout all count as
"not found in time"). All tests are on ranks, so this is a fair worst value.

Main analysis (hypothesis H1: with ElmObserver the bug is found faster),
participants with both measured tasks:
    crossover test  – per participant d = time(task 1) − time(task 2);
                      Mann–Whitney U test of d between the groups. This
                      removes the difference between the tasks (period and
                      task are the same here). Tool effect estimate:
                      (median d of group 1 − median d of group 2) / 2,
                      positive = faster with ElmObserver. Effect size:
                      rank-biserial correlation.
    carry-over      – Mann–Whitney U test of time(task 1) + time(task 2)
                      between the groups (a check; it has low power).
Also: accuracy by tool (exact McNemar test), SEQ by tool (paired Wilcoxon),
final preference (Wilcoxon against 4), all descriptive by task and tool.
"""

import argparse
import json
import math
from pathlib import Path

import pandas as pd
from scipy import stats

TOOLS = ["logs", "observer"]
NAMES = {"logs": "Debug.log", "observer": "ElmObserver"}
MEASURED = [1, 2]
DEFAULT_LIMIT = 300_000


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("csv")
    parser.add_argument("--out", default="analysis/out")
    args = parser.parse_args()
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    records = load_records(args.csv)
    tasks = task_table(records)
    participants = participant_table(records, tasks)
    complete = participants[participants["tasks"] == len(MEASURED)]["session"]
    main_tasks = tasks[tasks["session"].isin(complete)]
    done = participants[participants["session"].isin(complete)]

    tasks.to_csv(out / "tasks.csv", index=False)
    participants.to_csv(out / "participants.csv", index=False)

    results = analyse(main_tasks, done)
    lines = report(tasks, participants, main_tasks, done, results)
    (out / "summary.md").write_text("\n".join(lines), encoding="utf-8")
    (out / "results.tex").write_text(latex_table(results), encoding="utf-8")
    plot_times(main_tasks, out)
    print("\n".join(lines))
    print(f"\nFiles written to {out}/")


# Loading


def load_records(path):
    raw = pd.read_csv(path, dtype=str).fillna("")
    raw.columns = [c.strip().lower() for c in raw.columns]
    missing = {"session", "step", "payload"} - set(raw.columns)
    if missing:
        raise SystemExit(f"Missing columns {missing}. The form questions must be named session, step, payload, version.")
    rows = []
    for _, row in raw.iterrows():
        try:
            payload = json.loads(row["payload"])
        except json.JSONDecodeError:
            continue
        rows.append({"session": row["session"], "step": row["step"], "payload": payload,
                     "id": payload.get("_id"), "sentAt": payload.get("_sentAt", "")})
    records = pd.DataFrame(rows)
    if records.empty:
        raise SystemExit("No records found.")
    # A record can arrive twice (retry after a network error): keep the first.
    records = records.drop_duplicates(subset=["id"]).drop_duplicates(subset=["session", "step"])
    return records.sort_values(["session", "sentAt"]).reset_index(drop=True)


def task_table(records):
    """The measured tasks (task-1, task-2); the tutorial is in participant_table."""
    ratings = {}
    for _, r in records[records["step"].str.startswith("rating-")].iterrows():
        ratings[(r["session"], r["payload"]["position"])] = r["payload"]["answers"]
    rows = []
    for _, r in records[records["step"].str.startswith("task-")].iterrows():
        p = r["payload"]
        limit = p.get("timeLimitMs", DEFAULT_LIMIT)
        correct = bool(p["correct"])
        row = {
            "session": r["session"], "group": p.get("group"), "lang": p.get("lang"), "source": p.get("source"),
            "taskId": p["taskId"], "position": p["position"], "tool": p["tool"],
            "resumed": p.get("resumed", False), "restarts": p.get("restarts", 0), "tourReplays": p.get("tourReplays", 0),
            "correct": correct, "outcome": p["outcome"], "line": p["line"], "ms": p["ms"], "limitMs": limit,
            # Time to a correct answer; not found in time = the limit.
            "found_ms": p["ms"] if correct else limit,
            "seq": ratings.get((r["session"], p["position"]), {}).get("seq"),
        }
        for key, value in (p.get("usage") or {}).items():
            row[f"usage_{key}"] = value
        rows.append(row)
    return pd.DataFrame(rows)


def participant_table(records, tasks):
    rows = []
    for session, group in records.groupby("session"):
        by_step = {r["step"]: r["payload"] for _, r in group.iterrows()}
        first = group.iloc[0]["payload"]
        tour = by_step.get("tour", {})
        tutorial = by_step.get("tutorial", {})
        tutorial_ms = tutorial.get("ms") or 0
        row = {"session": session, "group": first.get("group"), "lang": first.get("lang"), "source": first.get("source"),
               "tasks": int((tasks["session"] == session).sum()) if not tasks.empty else 0,
               "completed": "complete" in by_step,
               "tourCompleted": tour.get("completed"), "tourSeen": tour.get("seen"), "tourMs": tour.get("ms"),
               "tutorialCorrect": tutorial.get("correct"), "tutorialMs": tutorial.get("ms"),
               "tutorialSwitches": tutorial.get("switches"),
               "tutorialObserverShare": (tutorial.get("msByTool") or {}).get("observer", 0) / tutorial_ms if tutorial_ms else math.nan}
        for key, value in by_step.get("background", {}).get("answers", {}).items():
            row[f"bg_{key}"] = ";".join(value) if isinstance(value, list) else value
        for key, value in by_step.get("final", {}).get("answers", {}).items():
            row[f"final_{key}"] = ";".join(value) if isinstance(value, list) else value
        rows.append(row)
    return pd.DataFrame(rows)


# Statistics


def analyse(main_tasks, done):
    results = {"n": done.shape[0]}
    wide = main_tasks.pivot_table(index=["session", "group"], columns="position", values="found_ms").reset_index()
    by_tool = main_tasks.pivot_table(index="session", columns="tool", values=["found_ms", "correct", "seq"], aggfunc="first")
    results["groups"] = wide["group"].value_counts().to_dict() if not wide.empty else {}

    # Crossover test on the period differences
    if not wide.empty and set(MEASURED) <= set(wide.columns):
        wide["d"] = wide[1] - wide[2]
        wide["sum"] = wide[1] + wide[2]
        d1 = wide.loc[wide["group"] == 1, "d"]
        d2 = wide.loc[wide["group"] == 2, "d"]
        results["crossover"] = mann_whitney(d1, d2)
        results["effectMs"] = (d1.median() - d2.median()) / 2 if len(d1) and len(d2) else math.nan
        results["carryover"] = mann_whitney(wide.loc[wide["group"] == 1, "sum"], wide.loc[wide["group"] == 2, "sum"])
    else:
        results["crossover"] = results["carryover"] = mann_whitney([], [])
        results["effectMs"] = math.nan

    # Times by tool (descriptive) and the plain paired test (ignores the task difference)
    times = by_tool["found_ms"] if "found_ms" in by_tool else pd.DataFrame()
    results["medianMs"] = {tool: times[tool].median() if tool in times else math.nan for tool in TOOLS}
    results["fasterWithObserver"] = int((times["observer"] < times["logs"]).sum()) if set(TOOLS) <= set(times.columns) else 0
    results["paired"] = paired_test(times.get("logs"), times.get("observer"))

    # Accuracy by tool: exact McNemar test on the discordant pairs
    correct = by_tool["correct"].astype(bool) if "correct" in by_tool else pd.DataFrame()
    if set(TOOLS) <= set(correct.columns):
        only_observer = int((correct["observer"] & ~correct["logs"]).sum())
        only_logs = int((correct["logs"] & ~correct["observer"]).sum())
        p = stats.binomtest(only_observer, only_observer + only_logs).pvalue if only_observer + only_logs else math.nan
        results["accuracy"] = {"logs": int(correct["logs"].sum()), "observer": int(correct["observer"].sum()),
                               "onlyObserver": only_observer, "onlyLogs": only_logs, "p": p}
    else:
        results["accuracy"] = {"logs": 0, "observer": 0, "onlyObserver": 0, "onlyLogs": 0, "p": math.nan}

    # Difficulty (SEQ, 1 = very easy, 7 = very difficult) by tool
    seq = by_tool["seq"] if "seq" in by_tool else pd.DataFrame()
    results["seq"] = paired_test(seq.get("logs"), seq.get("observer"))

    # Final preference against the middle of the scale
    prefer = done["final_preferTool"].dropna().astype(float) if "final_preferTool" in done else pd.Series(dtype=float)
    results["prefer"] = one_sample(prefer, 4)
    results["preferObserver"] = int((prefer >= 5).sum())
    results["preferLogs"] = int((prefer <= 3).sum())
    return results


def mann_whitney(x, y):
    x = pd.Series(x, dtype=float).dropna()
    y = pd.Series(y, dtype=float).dropna()
    result = {"n1": len(x), "n2": len(y), "U": math.nan, "p": math.nan, "r": math.nan}
    if len(x) and len(y):
        test = stats.mannwhitneyu(x, y, alternative="two-sided", method="auto")
        result["U"], result["p"] = float(test.statistic), float(test.pvalue)
        # Rank-biserial correlation: > 0 when the values of x tend to be larger.
        result["r"] = 2 * result["U"] / (len(x) * len(y)) - 1
    return result


def one_sample(values, centre):
    values = pd.Series(values, dtype=float).dropna()
    result = {"n": len(values), "median": values.median(), "mean": values.mean(), "W": math.nan, "p": math.nan}
    diff = values - centre
    if len(values) >= 2 and (diff != 0).any():
        test = stats.wilcoxon(diff, zero_method="wilcox")
        result["W"], result["p"] = float(test.statistic), float(test.pvalue)
    return result


def paired_test(x, y):
    if x is None or y is None:
        return {"n": 0, "W": math.nan, "p": math.nan, "xMedian": math.nan, "yMedian": math.nan}
    mask = x.notna() & y.notna()
    x, y = x[mask].astype(float), y[mask].astype(float)
    result = {"n": int(mask.sum()), "xMedian": x.median(), "yMedian": y.median(), "W": math.nan, "p": math.nan}
    if result["n"] >= 2 and (x != y).any():
        test = stats.wilcoxon(x, y, zero_method="wilcox")
        result["W"], result["p"] = float(test.statistic), float(test.pvalue)
    return result


# Report


def report(tasks, participants, main_tasks, done, results):
    lines = ["# ElmObserver survey – results", ""]
    lines += [f"- Sessions started: {participants.shape[0]}",
              f"- Finished both measured tasks: {results['n']} "
              f"(group 1: {results['groups'].get(1, 0)}, group 2: {results['groups'].get(2, 0)})",
              f"- Completed the questionnaire: {participants['completed'].sum()}",
              f"- Tasks restarted after a page reload: {int(tasks['resumed'].sum()) if not tasks.empty else 0}", ""]

    lines += ["## Participants (finished both tasks)", ""]
    for column in ["source", "lang", "group", "bg_role", "bg_programmingYears", "bg_elmExperience", "bg_mvuExperience", "bg_usedElmObserver"]:
        if column in done:
            counts = done[column].value_counts(dropna=False).to_dict()
            lines.append(f"- {column}: " + ", ".join(f"{k}: {v}" for k, v in counts.items()))
    if "bg_debugHabits" in done:
        habits = done["bg_debugHabits"].dropna().str.split(";").explode()
        habits = habits[habits != ""].value_counts().to_dict()
        lines.append("- bg_debugHabits: " + ", ".join(f"{k}: {v}" for k, v in habits.items()))
    if "tourCompleted" in done:
        lines.append(f"- Tour completed: {int(done['tourCompleted'].fillna(False).astype(bool).sum())} of {len(done)}, "
                     f"median {fmt(done['tourMs'].dropna().median() / 1000, 0)} s")
    if "tutorialMs" in done:
        lines.append(f"- Tutorial: correct {int(done['tutorialCorrect'].fillna(False).astype(bool).sum())} of {len(done)}, "
                     f"median time {fmt(done['tutorialMs'].dropna().median() / 1000, 0)} s, "
                     f"median share of time in ElmObserver {fmt(done['tutorialObserverShare'].dropna().median())}")
    lines.append("")

    c, co = results["crossover"], results["carryover"]
    m = results["medianMs"]
    pr_ = results["paired"]
    lines += ["## H1 – time to find the bug (crossover)", "",
              "Time to a correct answer; wrong, given up or timed out = the time limit.", "",
              f"- Median time: Debug.log {fmt(m['logs'] / 1000, 0)} s, ElmObserver {fmt(m['observer'] / 1000, 0)} s",
              f"- Faster with ElmObserver: {results['fasterWithObserver']} of {results['n']} participants",
              f"- Crossover test (Mann–Whitney on time(task 1) − time(task 2), group 1 vs group 2): "
              f"n = {c['n1']} + {c['n2']}, U = {fmt(c['U'], 1)}, p = {fmt_p(c['p'])}, rank-biserial r = {fmt(c['r'])} (positive = faster with ElmObserver)",
              f"- Estimated tool effect (positive = faster with ElmObserver): {fmt(results['effectMs'] / 1000, 0)} s",
              f"- Carry-over check (Mann–Whitney on the sum of both times): U = {fmt(co['U'], 1)}, p = {fmt_p(co['p'])}",
              f"- Plain paired Wilcoxon (ignores the task difference): n = {pr_['n']}, W = {fmt(pr_['W'], 1)}, p = {fmt_p(pr_['p'])}", ""]

    a = results["accuracy"]
    s = results["seq"]
    lines += ["## Accuracy and difficulty by tool", "",
              f"- Correct: Debug.log {a['logs']} of {results['n']}, ElmObserver {a['observer']} of {results['n']}; "
              f"only with ElmObserver {a['onlyObserver']}, only with Debug.log {a['onlyLogs']}; exact McNemar p = {fmt_p(a['p'])}",
              f"- SEQ (1 = very easy, 7 = very difficult): median Debug.log {fmt(s['xMedian'], 1)}, ElmObserver {fmt(s['yMedian'], 1)}; "
              f"paired Wilcoxon n = {s['n']}, W = {fmt(s['W'], 1)}, p = {fmt_p(s['p'])}", ""]

    lines += ["## By task and tool (descriptive)", "",
              "| Task | Tool | n | correct | median time to correct answer (s) | timeouts | gave up | median SEQ |",
              "|---|---|---|---|---|---|---|---|"]
    for (task, tool), group in main_tasks.groupby(["position", "tool"]):
        ok = group[group["correct"]]
        lines.append(f"| {task} ({group['taskId'].iloc[0]}) | {NAMES.get(tool, tool)} | {len(group)} | {len(ok)} | "
                     f"{fmt(ok['ms'].median() / 1000, 0)} | {(group['outcome'] == 'timeout').sum()} | "
                     f"{(group['outcome'] == 'gaveUp').sum()} | {fmt(group['seq'].median(), 1)} |")
    lines.append("")

    lines += ["## Tool use (medians per task)", ""]
    for tool, group in main_tasks.groupby("tool"):
        usage_columns = [c for c in group.columns if c.startswith("usage_")]
        values = {c[6:]: group[c].median() for c in usage_columns if group[c].notna().any()}
        lines.append(f"- {NAMES.get(tool, tool)}: " + ", ".join(f"{k} {fmt(v, 0)}" for k, v in values.items()))
    lines.append("")

    pr = results["prefer"]
    lines += ["## Final answers", "",
              f"- Which tool helped more (1 = console, 7 = ElmObserver): median {fmt(pr['median'], 1)}, mean {fmt(pr['mean'])}, "
              f"n = {pr['n']}, ElmObserver (5–7): {results['preferObserver']}, console (1–3): {results['preferLogs']}; "
              f"Wilcoxon against 4: W = {fmt(pr['W'], 1)}, p = {fmt_p(pr['p'])}"]
    if "final_usefulFeatures" in participants:
        features = participants["final_usefulFeatures"].dropna().str.split(";").explode()
        features = features[features != ""].value_counts().to_dict()
        lines.append("- Useful ElmObserver parts: " + ", ".join(f"{k}: {v}" for k, v in features.items()))
    lines.append("")

    lines += ["## Open answers", ""]
    if "final_comments" in participants:
        answers = [a for a in participants["final_comments"].dropna() if str(a).strip()]
        lines += [f"- {a}" for a in answers] or ["- (none)"]
    lines.append("")
    return lines


def pct(k, n):
    return f"{k / n:.0%}" if n else "–"


def fmt_p(value):
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "–"
    return "< 0.001" if value < 0.001 else f"{value:.3f}"


def fmt(value, digits=2):
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "–"
    return f"{value:.{digits}f}"


def latex_table(results):
    c = results["crossover"]
    m = results["medianMs"]
    a = results["accuracy"]
    s = results["seq"]
    pr = results["prefer"]
    n = results["n"]
    tex_p = lambda p: fmt_p(p).replace("<", "$<$")
    sec = lambda ms: fmt(ms / 1000, 0) if not (isinstance(ms, float) and math.isnan(ms)) else "–"
    rows = [
        f"Čas do nájdenia chyby, medián (s) & {sec(m['logs'])} & {sec(m['observer'])} & {tex_p(c['p'])} \\\\",
        f"Správne nájdená chyba & {a['logs']} / {n} & {a['observer']} / {n} & {tex_p(a['p'])} \\\\",
        f"Náročnosť (SEQ, 7 = veľmi náročná), medián & {fmt(s['xMedian'], 1)} & {fmt(s['yMedian'], 1)} & {tex_p(s['p'])} \\\\",
        "\\hline",
        f"\\multicolumn{{3}}{{l}}{{Preferencia 1 = Debug.log, 7 = ElmObserver (medián {fmt(pr['median'], 1)}, test oproti 4)}} & {tex_p(pr['p'])} \\\\",
    ]
    return "\n".join([
        "\\begin{table}[htbp]",
        "\\centering",
        "\\begin{tabular}{lrrr}",
        "\\hline",
        "Meranie & Debug.log & ElmObserver & $p$ \\\\",
        "\\hline",
        *rows,
        "\\hline",
        "\\end{tabular}",
        f"\\caption{{Crossover AB/BA, $n = {n}$ účastníkov. Čas: Mann–Whitneyho test rozdielov medzi skupinami "
        f"(rank-biserial $r = {fmt(c['r'])}$, kladné = rýchlejšie s ElmObserverom); správnosť: presný McNemarov test; SEQ: párový Wilcoxonov test; "
        f"preferencia: jednovýberový Wilcoxonov test. Nesprávna odpoveď, vzdanie a vypršanie času sa počítajú ako časový limit.}}",
        "\\label{tab:experiment-h1}",
        "\\end{table}",
        "",
    ])


def plot_times(main_tasks, out):
    import matplotlib

    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    times = main_tasks.pivot_table(index=["session", "group"], columns="tool", values="found_ms").dropna()
    if times.empty or not set(TOOLS) <= set(times.columns):
        return
    fig, axis = plt.subplots(figsize=(4.2, 3.8))
    for (_, group), row in times.iterrows():
        color = "#1f77b4" if group == 1 else "#ff7f0e"
        axis.plot([0, 1], [row["logs"] / 1000, row["observer"] / 1000], marker="o", color=color, alpha=0.6, linewidth=1)
    axis.set_xticks([0, 1], [NAMES["logs"], NAMES["observer"]])
    axis.set_xlim(-0.3, 1.3)
    axis.set_ylabel("time to a correct answer (s)")
    axis.plot([], [], color="#1f77b4", label="group 1 (Debug.log first)")
    axis.plot([], [], color="#ff7f0e", label="group 2 (ElmObserver first)")
    axis.legend(fontsize=8, loc="upper right")
    axis.grid(axis="y", alpha=0.3)
    fig.tight_layout()
    fig.savefig(out / "times.pdf")
    fig.savefig(out / "times.png", dpi=160)
    plt.close(fig)


if __name__ == "__main__":
    main()
