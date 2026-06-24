"""
Trend analysis: turns a list of match-statistic dicts into per-metric trend
lines using NumPy's linear least-squares fit, then classifies each metric
as improving / declining / stable based on the slope relative to the
metric's own scale (so "goals" and "minutes played" are judged fairly on
the same improving/declining scale despite very different magnitudes).
"""
import numpy as np
import pandas as pd

METRICS = [
    "goals", "assists", "shots", "shotsOnTarget", "passesCompleted",
    "tackles", "interceptions", "duelsWon", "minutesPlayed", "matchRating",
]

# Slope threshold, expressed as a fraction of the metric's mean, below which
# we call a trend "stable" rather than improving/declining. Prevents tiny
# noisy slopes on small sample sizes from being over-interpreted.
STABLE_THRESHOLD_RATIO = 0.03


def _dataframe(matches: list[dict]) -> pd.DataFrame:
    df = pd.DataFrame(matches)
    df["matchDate"] = pd.to_datetime(df["matchDate"])
    df = df.sort_values("matchDate").reset_index(drop=True)
    # Pass accuracy is derived, not stored directly, but is one of the most
    # meaningful trend metrics for a soccer player.
    if {"passesCompleted", "passesAttempted"}.issubset(df.columns):
        df["passAccuracy"] = np.where(
            df["passesAttempted"] > 0,
            (df["passesCompleted"] / df["passesAttempted"]) * 100,
            np.nan,
        )
    return df


def compute_trends(matches: list[dict]) -> dict:
    if not matches:
        return {"matchCount": 0, "trends": [], "overallVerdict": "No data yet."}

    df = _dataframe(matches)
    x = np.arange(len(df))  # match index used as the time axis (evenly spaced is fine for a trend direction)

    trends = []
    metrics_to_check = METRICS + (["passAccuracy"] if "passAccuracy" in df.columns else [])

    for metric in metrics_to_check:
        if metric not in df.columns:
            continue
        y = df[metric].fillna(0).to_numpy(dtype=float)
        if len(y) < 2 or np.all(y == y[0]):
            slope, intercept = 0.0, float(y[0]) if len(y) else 0.0
        else:
            slope, intercept = np.polyfit(x, y, 1)

        mean_val = float(np.mean(y)) if len(y) else 0.0
        ratio = abs(slope) / mean_val if mean_val else 0.0

        if ratio < STABLE_THRESHOLD_RATIO:
            direction = "stable"
        elif slope > 0:
            direction = "improving"
        else:
            direction = "declining"

        trend_line = (slope * x + intercept).round(2).tolist()

        trends.append({
            "metric": metric,
            "direction": direction,
            "slope": round(float(slope), 4),
            "currentAverage": round(mean_val, 2),
            "values": y.round(2).tolist(),
            "trendLine": trend_line,
            "dates": df["matchDate"].dt.strftime("%Y-%m-%d").tolist(),
        })

    return {
        "matchCount": len(df),
        "trends": trends,
        "overallVerdict": _summarize(trends),
    }


def _summarize(trends: list[dict]) -> str:
    improving = [t["metric"] for t in trends if t["direction"] == "improving"]
    declining = [t["metric"] for t in trends if t["direction"] == "declining"]

    if not improving and not declining:
        return "Performance has been steady across tracked metrics."

    parts = []
    if improving:
        parts.append(f"Improving in {', '.join(improving[:3])}")
    if declining:
        parts.append(f"declining in {', '.join(declining[:3])}")
    return " while ".join(parts) + "."
