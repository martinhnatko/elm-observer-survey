"""
Generates a fake Google Forms CSV export with the same structure as the real
one, to test analyze.py before real data exists. The numbers are random and
mean nothing.

    python analysis/simulate.py analysis/data/simulated.csv --participants 20
"""

import argparse
import csv
import json
import random
import uuid
from datetime import datetime, timedelta

TUTORIAL = "counter"
TASKS = ["cart", "form"]
BUG_LINES = {"counter": [68], "cart": [48], "form": [81]}
LIMIT = 300_000


def task_tool(group, position):
    """Group 1: task 1 console, task 2 ElmObserver; group 2 the other way round."""
    return "logs" if (position == 1) == (group == 1) else "observer"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("output")
    parser.add_argument("--participants", type=int, default=20)
    parser.add_argument("--seed", type=int, default=1)
    args = parser.parse_args()
    rng = random.Random(args.seed)

    rows = []
    clock = datetime(2026, 12, 8, 9, 0)
    for index in range(args.participants):
        session = str(uuid.UUID(int=rng.getrandbits(128)))
        group = index % 2 + 1
        common = {"group": group, "lang": rng.choice(["sk", "en"]), "source": rng.choice(["fiit", "discourse"])}

        def add(step, payload):
            nonlocal clock
            clock += timedelta(seconds=rng.randint(20, 200))
            payload = {**payload, **common, "_id": str(uuid.uuid4()), "_sentAt": clock.isoformat()}
            rows.append([clock.strftime("%d/%m/%Y %H:%M:%S"), session, step, json.dumps(payload), "3.0.0"])

        add("start", {"viewport": {"width": 1440, "height": 900}})
        add("background", {"answers": {
            "role": rng.choice(["student", "professional", "hobby"]),
            "programmingYears": rng.choice(["1-2", "3-5", "6-10"]),
            "elmExperience": rng.choice(["none", "tried", "projects", "work"]),
            "mvuExperience": rng.choice(["little", "some", "much"]),
            "debugHabits": rng.sample(["print", "breakpoints", "devtools", "tests"], 2),
            "usedElmObserver": "no",
        }})
        add("tour", {"completed": rng.random() < 0.85, "seen": 10, "ms": rng.randint(40_000, 120_000)})
        add("tutorial", fake_task(rng, TUTORIAL, 0, None))
        if rng.random() < 0.1:
            continue  # dropped out after the tutorial
        for position, task in enumerate(TASKS, start=1):
            add(f"task-{position}", fake_task(rng, task, position, task_tool(group, position)))
            add(f"rating-{position}", {"taskId": task, "position": position, "answers": {"seq": rng.randint(2, 7)}})
        add("final", {"answers": {
            "preferTool": rng.choice([3, 4, 5, 5, 6, 6, 7]),
            "usefulFeatures": rng.sample(["messageList", "messageValue", "diff", "stateTree", "timeTravel", "filter"], 3),
            "comments": rng.choice(["", "Search in the model tree", "Hard to see long lists"]),
        }})
        add("complete", {"summary": {}})

    with open(args.output, "w", newline="", encoding="utf-8") as handle:
        writer = csv.writer(handle)
        writer.writerow(["Timestamp", "session", "step", "payload", "version"])
        writer.writerows(rows)
    print(f"wrote {len(rows)} rows for {args.participants} participants to {args.output}")


def fake_task(rng, task, position, tool):
    # Fake behaviour: a little faster with ElmObserver; the form is harder than the shop.
    centre = 11.0 + (0.4 if task == "form" else 0) - (0.25 if tool == "observer" else 0)
    ms = min(LIMIT, int(rng.lognormvariate(centre, 0.5)))
    outcome = "timeout" if ms >= LIMIT else rng.choice(["answered"] * 9 + ["gaveUp"])
    start = tool or "observer"
    log = [{"t": 0, "tool": start, "by": "start"}]
    if tool is None and rng.random() < 0.7:  # the tutorial: both tools tried
        log.append({"t": int(ms * rng.uniform(0.2, 0.7)), "tool": "logs", "by": "user"})
    by_tool = {"observer": 0, "logs": 0}
    for i, entry in enumerate(log):
        end = log[i + 1]["t"] if i + 1 < len(log) else ms
        by_tool[entry["tool"]] += end - entry["t"]
    answered = outcome == "answered"
    correct = answered and rng.random() < 0.8
    line = (BUG_LINES[task][0] if correct else 12) if answered else None
    return {
        "taskId": task, "position": position, "tool": tool, "startTool": start, "startedAt": "", "resumed": False,
        "line": line, "correct": correct, "ms": ms, "outcome": outcome, "selectionChanges": 1,
        "bugLines": BUG_LINES[task], "toolLog": log, "msByTool": by_tool, "toolAtAnswer": log[-1]["tool"],
        "switches": len(log) - 1, "tourReplays": 0, "restarts": rng.randint(0, 1),
        "usage": {"appMessages": rng.randint(3, 40), "observerClicks": rng.randint(0, 20), "consoleScrolls": rng.randint(0, 30)},
        "timeLimitMs": LIMIT, "viewport": {"width": 1440, "height": 900},
    }


if __name__ == "__main__":
    main()
