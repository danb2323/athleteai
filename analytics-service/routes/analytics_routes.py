"""
FastAPI routes exposed to the Node backend. This service never talks to
the database or the frontend directly — it's a pure compute layer that
takes JSON in (rows of match statistics already fetched via Prisma) and
returns JSON out (trends, summaries, base64 chart images).
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import matplotlib.pyplot as plt
import pandas as pd

from services.trend_analysis import compute_trends
from services.performance_metrics import monthly_summary, compare_players
from services.report_generator import build_report
from utils.chart_utils import style_axes, figure_to_base64, COLORS

router = APIRouter()


class MatchRow(BaseModel):
    matchDate: str
    opponent: str | None = None
    minutesPlayed: int = 0
    goals: int = 0
    assists: int = 0
    shots: int = 0
    shotsOnTarget: int = 0
    passesAttempted: int = 0
    passesCompleted: int = 0
    tackles: int = 0
    interceptions: int = 0
    duelsWon: int = 0
    distanceKm: float | None = None
    matchRating: float = 0


class TrendsRequest(BaseModel):
    matches: list[MatchRow]


class MonthlyRequest(BaseModel):
    matches: list[MatchRow]


class PlayerPayload(BaseModel):
    id: str
    name: str
    matches: list[MatchRow]


class CompareRequest(BaseModel):
    players: list[PlayerPayload]


class ChartRequest(BaseModel):
    matches: list[MatchRow]
    metric: str = "matchRating"


class AthletePayload(BaseModel):
    id: str
    name: str


class ReportRequest(BaseModel):
    athlete: AthletePayload
    matches: list[MatchRow]


def _dicts(matches):
    return [m.model_dump() for m in matches]


@router.post("/analyze/trends")
def analyze_trends(req: TrendsRequest):
    if not req.matches:
        return {"matchCount": 0, "trends": [], "overallVerdict": "No data yet."}
    return compute_trends(_dicts(req.matches))


@router.post("/analyze/monthly")
def analyze_monthly(req: MonthlyRequest):
    return {"monthly": monthly_summary(_dicts(req.matches))}


@router.post("/analyze/compare")
def analyze_compare(req: CompareRequest):
    if len(req.players) < 2:
        raise HTTPException(400, "At least two players are required for comparison")
    payload = [{"id": p.id, "name": p.name, "matches": _dicts(p.matches)} for p in req.players]
    return compare_players(payload)


@router.post("/analyze/chart")
def analyze_chart(req: ChartRequest):
    matches = _dicts(req.matches)
    if not matches:
        raise HTTPException(400, "No match data provided")

    df = pd.DataFrame(matches)
    df["matchDate"] = pd.to_datetime(df["matchDate"])
    df = df.sort_values("matchDate")

    if req.metric not in df.columns:
        raise HTTPException(400, f"Unknown metric: {req.metric}")

    fig, ax = plt.subplots(figsize=(7, 3.2))
    ax.bar(df["matchDate"].dt.strftime("%m/%d"), df[req.metric], color=COLORS["secondary"])
    style_axes(ax, title=f"{req.metric} per match", ylabel=req.metric)
    fig.autofmt_xdate()

    return {"metric": req.metric, "chartBase64": figure_to_base64(fig)}


@router.post("/analyze/report")
def analyze_report(req: ReportRequest):
    return build_report(req.athlete.model_dump(), _dicts(req.matches))
