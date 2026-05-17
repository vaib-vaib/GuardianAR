# API Contract

Base URL: `http://127.0.0.1:8000`

## `GET /health`

Response:

```json
{
  "status": "ok",
  "service": "guardianar-api"
}
```

## `POST /v1/stress/score`

Request:

```json
{
  "session_id": "demo-123",
  "scenario": "parking_lot_night",
  "threat_level": "medium",
  "recent_frames": [
    {
      "timestamp_ms": 1710000000,
      "face_tension": 0.72,
      "voice_tremor": 0.51,
      "gaze_stability": 0.48,
      "response_delay_ms": 1250,
      "posture_confidence": 0.41
    }
  ]
}
```

Response:

```json
{
  "stress_score": 63,
  "stress_zone": "elevated",
  "coaching_prompt": "Breathe in for 4 seconds, out for 4. Step back and move toward a safer route.",
  "recommended_actions": ["step_back", "move_to_light", "seek_help"],
  "breakdown": {
    "face_tension": 0.72,
    "voice_tremor": 0.51,
    "response_delay": 0.62,
    "gaze_instability": 0.52,
    "posture_risk": 0.59
  }
}
```

## `POST /v1/decision/evaluate`

Request:

```json
{
  "session_id": "demo-123",
  "scenario": "parking_lot_night",
  "threat_level": "medium",
  "stress_score": 63,
  "action": "move_to_light",
  "elapsed_seconds": 2.3
}
```

## `POST /v1/session/summary`

Request:

```json
{
  "session_id": "demo-123",
  "scenario": "parking_lot_night",
  "reaction_times_ms": [1320, 950, 810],
  "stress_scores": [68, 56, 49],
  "safe_actions": 2,
  "total_actions": 3
}
```
