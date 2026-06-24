"""
Monthly rollups and multi-player comparison logic — the heavier aggregation
work the Node API delegates here instead of doing in JS, both to keep the
Pandas/NumPy skillset visible and because this is genuinely where a
vectorized groupby outperforms hand-rolled loops as data grows.
"""
import numpy as np
import pandas as pd


def monthly_summary(matches: list[dict]) -> list[dict]:
    df = pd.DataFrame(matches)
    if df.empty:
        return []

    df["matchDate"] = pd.to_datetime(df["matchDate"])
    df["month"] = df["matchDate"].dt.strftime("%Y-%m")

    agg = df.groupby("month").agg(
        matches=("matchDate", "count"),
        goals=("goals", "sum"),
        assists=("assists", "sum"),
        minutesPlayed=("minutesPlayed", "sum"),
        avgRating=("matchRating", "mean"),
        shots=("shots", "sum"),
        tackles=("tackles", "sum"),
    ).reset_index()

    agg["avgRating"] = agg["avgRating"].round(2)
    return agg.sort_values("month").to_dict(orient="records")


def compare_players(players: list[dict]) -> dict:
    """
    players: [{ id, name, matches: [ {goals, assists, ...}, ... ] }, ...]
    Returns aggregate per-player metrics suitable for a radar/bar chart,
    plus a simple composite "form score" so a coach gets one ranking number.
    """
    rows = []
    for p in players:
        df = pd.DataFrame(p["matches"])
        if df.empty:
            rows.append({"id": p["id"], "name": p["name"], "matches": 0})
            continue

        pass_acc = (
            (df["passesCompleted"].sum() / df["passesAttempted"].sum() * 100)
            if df["passesAttempted"].sum() > 0
            else 0
        )

        row = {
            "id": p["id"],
            "name": p["name"],
            "matches": int(len(df)),
            "avgRating": round(float(df["matchRating"].mean()), 2),
            "goalsPerMatch": round(float(df["goals"].mean()), 2),
            "assistsPerMatch": round(float(df["assists"].mean()), 2),
            "tacklesPerMatch": round(float(df["tackles"].mean()), 2),
            "passAccuracy": round(float(pass_acc), 1),
            "minutesPerMatch": round(float(df["minutesPlayed"].mean()), 1),
        }
        # Composite score: weighted blend normalized loosely to a 0-100 scale.
        # Intentionally simple/transparent rather than a black-box model —
        # coaches need to be able to explain the ranking.
        row["formScore"] = round(
            row["avgRating"] * 6
            + row["goalsPerMatch"] * 8
            + row["assistsPerMatch"] * 6
            + (row["passAccuracy"] / 100) * 10,
            1,
        )
        rows.append(row)

    rows.sort(key=lambda r: r.get("formScore", 0), reverse=True)
    return {"players": rows}
