from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_stress_score_endpoint() -> None:
    payload = {
        "session_id": "demo-1",
        "scenario": "parking_lot_night",
        "threat_level": "high",
        "recent_frames": [
            {
                "timestamp_ms": 100,
                "face_tension": 0.8,
                "voice_tremor": 0.7,
                "gaze_stability": 0.4,
                "response_delay_ms": 1300,
                "posture_confidence": 0.45,
            }
        ],
    }
    response = client.post("/v1/stress/score", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert 0 <= data["stress_score"] <= 100
    assert data["stress_zone"] in {"calm", "elevated", "critical"}


def test_session_summary() -> None:
    payload = {
        "session_id": "demo-1",
        "scenario": "parking_lot_night",
        "reaction_times_ms": [1200, 980, 810],
        "stress_scores": [72, 60, 51],
        "safe_actions": 2,
        "total_actions": 3,
    }

    response = client.post("/v1/session/summary", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["resilience_trend"] in {"improving", "stable", "declining"}
    assert len(data["metrics"]) == 4
