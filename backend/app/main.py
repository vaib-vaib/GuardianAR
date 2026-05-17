from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.models import DecisionRequest, DecisionResponse, SessionSummaryRequest, SessionSummaryResponse, StressRequest, StressResponse
from app.services.stress_engine import StressEngine

app = FastAPI(
    title="GuardianAR API",
    version="0.1.0",
    description="AI-powered emotional resilience and personal safety coaching backend.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:8080",
        "http://localhost:8080",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

engine = StressEngine()


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "guardianar-api"}


@app.post("/v1/stress/score", response_model=StressResponse)
def score_stress(payload: StressRequest) -> StressResponse:
    return engine.score_stress(payload)


@app.post("/v1/decision/evaluate", response_model=DecisionResponse)
def evaluate_decision(payload: DecisionRequest) -> DecisionResponse:
    return engine.score_decision(payload)


@app.post("/v1/session/summary", response_model=SessionSummaryResponse)
def session_summary(payload: SessionSummaryRequest) -> SessionSummaryResponse:
    return engine.summarize_session(payload)
