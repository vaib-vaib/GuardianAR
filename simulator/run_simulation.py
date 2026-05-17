import json
import random
import time
from dataclasses import dataclass

import requests

BASE_URL = "http://127.0.0.1:8000"


@dataclass
class SimFrame:
    timestamp_ms: int
    face_tension: float
    voice_tremor: float
    gaze_stability: float
    response_delay_ms: int
    posture_confidence: float


def generate_frames(count: int = 6) -> list[dict]:
    frames = []
    now = int(time.time() * 1000)
    for i in range(count):
        frames.append(
            SimFrame(
                timestamp_ms=now + i * 200,
                face_tension=round(random.uniform(0.35, 0.9), 3),
                voice_tremor=round(random.uniform(0.25, 0.85), 3),
                gaze_stability=round(random.uniform(0.3, 0.95), 3),
                response_delay_ms=random.randint(350, 1700),
                posture_confidence=round(random.uniform(0.2, 0.9), 3),
            ).__dict__
        )
    return frames


def main() -> None:
    session_id = f"session-{int(time.time())}"

    stress_payload = {
        "session_id": session_id,
        "scenario": "parking_lot_night",
        "threat_level": "medium",
        "recent_frames": generate_frames(),
    }

    stress = requests.post(f"{BASE_URL}/v1/stress/score", json=stress_payload, timeout=10).json()

    decision_payload = {
        "session_id": session_id,
        "scenario": "parking_lot_night",
        "threat_level": "medium",
        "stress_score": stress["stress_score"],
        "action": stress["recommended_actions"][0],
        "elapsed_seconds": round(random.uniform(1.0, 5.0), 2),
    }

    decision = requests.post(
        f"{BASE_URL}/v1/decision/evaluate", json=decision_payload, timeout=10
    ).json()

    trend_scores = [
        max(0, min(100, stress["stress_score"] + random.randint(-6, 6) - i * 4))
        for i in range(5)
    ]
    reaction_times = [random.randint(700, 1600) for _ in range(5)]

    summary_payload = {
        "session_id": session_id,
        "scenario": "parking_lot_night",
        "reaction_times_ms": reaction_times,
        "stress_scores": trend_scores,
        "safe_actions": random.randint(2, 5),
        "total_actions": 5,
    }

    summary = requests.post(f"{BASE_URL}/v1/session/summary", json=summary_payload, timeout=10).json()

    output = {
        "stress": stress,
        "decision": decision,
        "summary": summary,
    }
    print(json.dumps(output, indent=2))


if __name__ == "__main__":
    main()
