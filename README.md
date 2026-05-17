# GuardianAR

GuardianAR is a AR safety training simulator that adapts in real-time to user emotional state and trains panic recovery under pressure.

## 🚀 Features

- **Modern React UI** - Built with React 18, Vite, and Tailwind CSS for a polished, responsive interface
- **Interactive AR Simulator** - Canvas-based parking lot scene with real-time threat visualization
- **Real-time Stress Scoring** - AI-powered stress analysis with adaptive coaching prompts
- **AR-Style Interactions** - Clickable zones instead of buttons for intuitive AR-like experience
- **Live Metrics Dashboard** - Interactive charts for stress trends and reaction times
- **Camera Face Capture** - Real-time video integration with virtual avatar fallback
- **Enhanced Visuals** - Parked cars, skull threat icon, glowing effects, and smooth animations

## 📁 Project Structure

```
guardianar/
├── backend/              # FastAPI service for stress scoring and decision evaluation
│   ├── app/
│   │   ├── main.py      # API endpoints
│   │   ├── models.py    # Data models
│   │   └── services/
│   │       └── stress_engine.py  # Stress scoring logic
│   ├── requirements.txt
│   └── tests/
├── simulator/           # Modern React-based AR simulator
│   ├── src/
│   │   ├── components/
│   │   │   ├── SceneVisualization.jsx  # Canvas rendering
│   │   │   ├── StatsPanel.jsx          # Metrics display
│   │   │   ├── StressChart.jsx         # Interactive charts
│   │   │   └── SessionLog.jsx          # Event logging
│   │   ├── App.jsx                    # Main application
│   │   └── main.jsx                   # Entry point
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── unity_integration/    # Unity C# scripts for AR client
├── dashboard/           # Legacy HTML dashboard (fallback)
└── docs/                # Architecture and API documentation
```

## 🛠️ Quick Start

### Prerequisites

- **Backend**: Python 3.8+
- **Simulator**: Node.js 18+ and npm

### 1) Run Backend API

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API docs available at: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### 2) Run Modern AR Simulator (Recommended)

```powershell
cd simulator
npm install
npm run dev
```

Open: [http://localhost:3000](http://localhost:3000)

**Simulator Features:**
- Interactive parking lot scene with parked cars
- Skull threat icon with aggressive animations
- AR-style clickable zones for actions (Step Back, Light, Help, Exit)
- Real-time camera face capture or virtual avatar mode
- Live stress charts and metrics
- Session event logging

### 3) Run Legacy Dashboard (Optional)

```powershell
# From repo root
python -m http.server 8080
```

Open: [http://127.0.0.1:8080/dashboard/index.html](http://127.0.0.1:8080/dashboard/index.html)

### 4) Run CLI Simulator (Optional)

```powershell
cd simulator
pip install -r requirements.txt
python run_simulation.py
```

### 5) Unity Integration (Optional)

See setup instructions in `unity_integration/README.md` for AR client integration.

## 🎮 Using the Simulator

1. **Start the Backend** - Ensure FastAPI is running on port 8000
2. **Launch the Simulator** - Run `npm run dev` in the simulator directory
3. **Choose Mode** - Select Camera (face capture) or Virtual avatar mode
4. **Start Scenario** - Click "Start Scenario" to begin the parking lot threat simulation
5. **Take Actions** - When the threat gets close, click on highlighted zones:
   - **STEP BACK** (blue zone) - Create distance from threat
   - **LIGHT** (yellow zone) - Move to well-lit area
   - **HELP** (green zone) - Seek assistance
   - **EXIT** (red zone) - Run to safe exit
6. **View Results** - Monitor stress scores, survival metrics, and coaching prompts in real-time

## 🎯 MVP Scope

- **Scenario**: Parking lot at night
- **Real-time Stress Score**: 0-100 scale with adaptive zones (calm/elevated/critical)
- **Adaptive Guidance**: Coaching prompts based on stress levels
- **Decision Scoring**: Survival, de-escalation, and panic recovery metrics
- **Session Analytics**: Stress trends and reaction time tracking

## 🔬 Hackathon Differentiator

GuardianAR goes beyond static self-defense tutorials by:
- Training decision quality under realistic emotional pressure
- Providing measurable, repeatable resilience outcomes
- Adapting coaching in real-time to user's emotional state
- Using AR-style interactions for immersive training experience

## 📊 API Endpoints

- `POST /v1/stress/score` - Real-time stress scoring from multimodal features
- `POST /v1/decision/evaluate` - Decision outcome evaluation and feedback
- `POST /v1/session/summary` - Session metrics and resilience trend

## 🛡️ Safety & Privacy

- Camera feed processed locally in browser
- No biometric data stored or transmitted
- Session data used only for real-time coaching
- Demo mode available without camera access

## 📝 Development

### Backend Development

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
pytest tests/
```

### Simulator Development

```powershell
cd simulator
npm run dev      # Development server
npm run build    # Production build
npm run preview  # Preview production build
```

## 🤝 Contributing

This is a hackathon project. For questions or improvements, please create an issue in the repository.

## 📄 License

MIT License - See LICENSE file for details
