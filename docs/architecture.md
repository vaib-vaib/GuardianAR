# GuardianAR Architecture

## System Components

1. AR Client (Unity + AR Foundation)
- Renders scenario overlays (threat actor, safe route indicators, help points).
- Captures CV/audio features from mobile camera/mic pipeline.
- Sends rolling signal frames to backend every 2-3 seconds.

2. AI Safety Backend (FastAPI)
- Computes stress score (0-100) from multimodal features.
- Maps stress to adaptive coaching zone.
- Evaluates user decisions and returns outcome scores.
- Summarizes session metrics and resilience trend.

3. Data Layer (Hackathon mode: in-memory + optional Firebase)
- Stores session events, actions, score trajectories.
- Feeds dashboard and leaderboard.

## Data Flow

1. User enters `parking_lot_night` scenario.
2. Client streams recent feature frames (`face_tension`, `voice_tremor`, `response_delay`, etc.).
3. `/v1/stress/score` returns:
- stress score
- stress zone (calm/elevated/critical)
- coaching prompt
- recommended actions
4. User picks an action.
5. `/v1/decision/evaluate` returns survival/de-escalation/recovery scores + feedback.
6. At scenario end, `/v1/session/summary` returns metrics and resilience trend.

## Why Judges Care

- Moves beyond static self-defense tutorials.
- Trains decision quality under realistic emotional pressure.
- Provides measurable, repeatable resilience outcomes.
