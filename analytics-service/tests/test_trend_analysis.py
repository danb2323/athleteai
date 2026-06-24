"""Quick unit tests for the trend-detection logic. Run with: pytest"""
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from services.trend_analysis import compute_trends


def _match(date, goals, rating):
    return {
        "matchDate": date,
        "goals": goals,
        "assists": 0,
        "shots": goals + 1,
        "shotsOnTarget": goals,
        "passesAttempted": 30,
        "passesCompleted": 25,
        "tackles": 2,
        "interceptions": 1,
        "duelsWon": 3,
        "minutesPlayed": 90,
        "matchRating": rating,
    }


def test_improving_trend_detected():
    matches = [
        _match("2026-01-01", 0, 6.0),
        _match("2026-01-08", 1, 6.8),
        _match("2026-01-15", 1, 7.5),
        _match("2026-01-22", 2, 8.4),
    ]
    result = compute_trends(matches)
    rating_trend = next(t for t in result["trends"] if t["metric"] == "matchRating")
    assert rating_trend["direction"] == "improving"


def test_stable_trend_when_flat():
    matches = [_match(f"2026-01-{d:02d}", 1, 7.0) for d in (1, 8, 15, 22)]
    result = compute_trends(matches)
    rating_trend = next(t for t in result["trends"] if t["metric"] == "matchRating")
    assert rating_trend["direction"] == "stable"


def test_empty_matches_returns_zero_count():
    result = compute_trends([])
    assert result["matchCount"] == 0
