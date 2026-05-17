from __future__ import annotations

from enum import Enum
from typing import List, Literal

from pydantic import BaseModel, Field, field_validator


class ScenarioType(str, Enum):
    PARKING_LOT = "parking_lot_night"


class ActionType(str, Enum):
    FREEZE = "freeze"
    STEP_BACK = "step_back"
    VERBAL_BOUNDARY = "verbal_boundary"
    MOVE_TO_LIGHT = "move_to_light"
    SEEK_HELP = "seek_help"
    RUN_TO_EXIT = "run_to_exit"


class ThreatLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class SignalFrame(BaseModel):
    timestamp_ms: int = Field(..., ge=0)
    face_tension: float = Field(..., ge=0.0, le=1.0)
    voice_tremor: float = Field(..., ge=0.0, le=1.0)
    gaze_stability: float = Field(..., ge=0.0, le=1.0)
    response_delay_ms: int = Field(..., ge=0)
    posture_confidence: float = Field(..., ge=0.0, le=1.0)


class StressRequest(BaseModel):
    session_id: str = Field(..., min_length=3, max_length=64)
    scenario: ScenarioType
    threat_level: ThreatLevel
    recent_frames: List[SignalFrame] = Field(..., min_length=1, max_length=60)


class StressBreakdown(BaseModel):
    face_tension: float
    voice_tremor: float
    response_delay: float
    gaze_instability: float
    posture_risk: float


class StressResponse(BaseModel):
    stress_score: int = Field(..., ge=0, le=100)
    stress_zone: Literal["calm", "elevated", "critical"]
    coaching_prompt: str
    recommended_actions: List[ActionType]
    breakdown: StressBreakdown


class DecisionRequest(BaseModel):
    session_id: str = Field(..., min_length=3, max_length=64)
    scenario: ScenarioType
    threat_level: ThreatLevel
    stress_score: int = Field(..., ge=0, le=100)
    action: ActionType
    elapsed_seconds: float = Field(..., ge=0)


class DecisionResponse(BaseModel):
    survival_score: int = Field(..., ge=0, le=100)
    deescalation_score: int = Field(..., ge=0, le=100)
    panic_recovery_score: int = Field(..., ge=0, le=100)
    feedback: str
    next_best_action: ActionType


class SessionMetric(BaseModel):
    name: str
    value: float
    unit: str


class SessionSummaryRequest(BaseModel):
    session_id: str = Field(..., min_length=3, max_length=64)
    scenario: ScenarioType
    reaction_times_ms: List[int] = Field(..., min_length=1)
    stress_scores: List[int] = Field(..., min_length=1)
    safe_actions: int = Field(..., ge=0)
    total_actions: int = Field(..., ge=1)

    @field_validator("stress_scores")
    @classmethod
    def validate_stress_scores(cls, scores: List[int]) -> List[int]:
        for score in scores:
            if score < 0 or score > 100:
                raise ValueError("stress score must be between 0 and 100")
        return scores


class SessionSummaryResponse(BaseModel):
    session_id: str
    scenario: ScenarioType
    metrics: List[SessionMetric]
    resilience_trend: Literal["improving", "stable", "declining"]
    ai_summary: str
