# GuardianAR MVP

GuardianAR is a prototype for personal safety and emotional resilience training.

This repository includes:

- `backend/`: FastAPI service for stress scoring, adaptive coaching, scenario branching, and session analytics.
- `simulator/`: CLI session simulator to generate realistic demo data without AR hardware.
- `unity_integration/`: Unity C# scripts for AR client integration.
- `dashboard/`: lightweight web dashboard for live demo metrics.
- `docs/`: architecture, API contract, and demo/pitch materials.

## What Is Implemented Now

- AI stress-scoring and adaptive-coaching backend.
- Decision scoring and resilience summary APIs.
- Unity AR scripts for:
  - world-space threat placement via AR raycast
  - world-anchored safe-route rendering
  - stress-driven scenario control loop
- Web dashboard fallback demo for judges.

## Quick Start

### 1) Run Backend API

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API docs: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### 2) Run Session Simulator (optional)

```powershell
cd simulator
pip install -r requirements.txt
python run_simulation.py
```

### 3) Run Dashboard (optional)

From repo root:

```powershell
python -m http.server 8080
```

Open: [http://127.0.0.1:8080/dashboard/index.html](http://127.0.0.1:8080/dashboard/index.html)

### 4) Wire AR Scene in Unity

Use setup instructions in `unity_integration/README.md`.

## MVP Scope

- One scenario: parking lot at night
- Real-time stress score (0-100)
- Adaptive guidance based on stress zones
- Decision outcome scoring
- Session dashboard metrics

## Hackathon Differentiator

GuardianAR is not just movement coaching. It adapts in real time to user emotional state and trains panic recovery under pressure.
