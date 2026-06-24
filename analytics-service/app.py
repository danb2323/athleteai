"""
AthleteAI Analytics Microservice
---------------------------------
A small FastAPI service dedicated to numerical/statistical work
(Pandas/NumPy aggregation, regression-based trend detection, and
Matplotlib chart rendering) that's a poor fit for the Node API.

Run directly:    uvicorn app:app --reload --port 8000
Run in Docker:    see ../docker-compose.yml
"""
import os
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.analytics_routes import router as analytics_router

load_dotenv()

app = FastAPI(
    title="AthleteAI Analytics Service",
    description="Statistical analysis & chart generation for AthleteAI sports analytics.",
    version="1.0.0",
)

allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(analytics_router)


@app.get("/")
def root():
    return {"service": "athleteai-analytics", "status": "ok"}


@app.get("/health")
def health():
    return {"status": "ok"}
