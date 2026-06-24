"""
Builds the structured payload behind the coach-facing "export report"
feature. Returns JSON (numbers + narrative strings) plus an embedded
matplotlib chart; the frontend/backend can render this directly or pipe it
into a PDF export.
"""
import matplotlib.pyplot as plt
import pandas as pd

from services.trend_analysis import compute_trends
from utils.chart_utils import style_axes, figure_to_base64, COLORS


def build_report(athlete: dict, matches: list[dict]) -> dict:
    if not matches:
        return {
            "athlete": athlete,
            "matchCount": 0,
            "summary": "No matches logged yet — nothing to report on.",
            "trends": [],
            "chartBase64": None,
        }

    df = pd.DataFrame(matches)
    df["matchDate"] = pd.to_datetime(df["matchDate"])
    df = df.sort_values("matchDate")

    trend_data = compute_trends(matches)

    fig, ax = plt.subplots(figsize=(7, 3.2))
    ax.plot(df["matchDate"], df["matchRating"], marker="o", color=COLORS["primary"], linewidth=2)
    style_axes(ax, title="Match Rating Over Time", ylabel="Rating (0–10)")
    fig.autofmt_xdate()
    chart_b64 = figure_to_base64(fig)

    totals = {
        "goals": int(df["goals"].sum()),
        "assists": int(df["assists"].sum()),
        "minutesPlayed": int(df["minutesPlayed"].sum()),
        "avgRating": round(float(df["matchRating"].mean()), 2),
    }

    summary = (
        f"{athlete.get('name', 'This athlete')} played {len(df)} matches, "
        f"contributing {totals['goals']} goals and {totals['assists']} assists "
        f"across {totals['minutesPlayed']} minutes, averaging a "
        f"{totals['avgRating']}/10 match rating. {trend_data['overallVerdict']}"
    )

    return {
        "athlete": athlete,
        "matchCount": len(df),
        "totals": totals,
        "summary": summary,
        "trends": trend_data["trends"],
        "chartBase64": chart_b64,
    }
