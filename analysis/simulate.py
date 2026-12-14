"""
Generates a fake CSV export of the Google Form responses (one row per
participant, the columns of src/survey/row.ts), to test analyze.py before
real data exists. The numbers are random and mean nothing.

    python analysis/simulate.py analysis/data/simulated.csv --participants 20
"""

import argparse
import csv
import random
from datetime import datetime, timedelta

TASKS = ["cart", "form"]
LIMIT_SECONDS = 300
DEBUG_HABITS = ["print", "breakpoints", "devtools", "tests"]
FEATURES = ["messageList", "messageValue", "diff", "stateTree", "timeTravel", "filter"]


def task_tool(group, position):
    """Group 1: task 1 console, task 2 ElmObserver; group 2 the other way round."""
    return "console" if (position == 1) == (group == 1) else "ElmObserver"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("output")
    parser.add_argument("--participants", type=int, default=20)
    parser.add_argument("--seed", type=int, default=1)
    args = parser.parse_args()
    rng = random.Random(args.seed)

    rows = []
    clock = datetime(2026, 12, 15, 9, 0)
    for index in range(args.participants):
        clock += timedelta(minutes=rng.randint(5, 90))
        rows.append(fake_participant(rng, index % 2 + 1, clock))

    with open(args.output, "w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)
    print(f"wrote {len(rows)} responses to {args.output}")


def fake_participant(rng, group, time):
    row = {
        "Timestamp": time.strftime("%d/%m/%Y %H:%M:%S"),
        "group": group,
        "lang": rng.choice(["sk", "en"]),
        "source": rng.choice(["fiit", "discourse"]),
        "role": rng.choice(["student", "professional", "hobby"]),
        "programmingYears": rng.choice(["1to2", "3to5", "6to10"]),
        "elmExperience": rng.choice(["none", "tried", "projects", "work"]),
        "mvuExperience": rng.choice(["little", "some", "much"]),
        "debugHabits": ", ".join(rng.sample(DEBUG_HABITS, 2)),
        "usedElmObserver": "no",
    }
    for position, task in enumerate(TASKS, start=1):
        tool = task_tool(group, position)
        result, seconds = fake_task(rng, task, tool)
        row.update({
            f"task{position}_tool": tool,
            f"task{position}_result": result,
            f"task{position}_seconds": seconds,
            f"task{position}_difficulty": rng.randint(2, 7),
        })
    row.update({
        "preferTool": rng.choice([3, 4, 5, 5, 6, 6, 7]),
        "usefulFeatures": ", ".join(rng.sample(FEATURES, 3)),
        "comments": rng.choice(["", "Search in the model tree", "Hard to see long lists"]),
    })
    return row


def fake_task(rng, task, tool):
    # Fake behaviour: a little faster with ElmObserver; the form is harder than the shop.
    centre = 4.1 + (0.4 if task == "form" else 0) - (0.25 if tool == "ElmObserver" else 0)
    seconds = min(LIMIT_SECONDS, round(rng.lognormvariate(centre, 0.5)))
    if seconds >= LIMIT_SECONDS:
        return "timeout", seconds
    result = rng.choice(["correct"] * 8 + ["wrong", "gaveUp"])
    return result, seconds


if __name__ == "__main__":
    main()
