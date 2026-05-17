# GuardianAR Modern Simulator

A hackathon-winning AR safety training simulator with modern React UI, real-time visualizations, and polished interactions.

## Features

- **Modern React UI** - Built with React 18, Vite, and Tailwind CSS
- **Real-time Stress Visualization** - Interactive charts showing stress trends and reaction times
- **Enhanced Scene Graphics** - Improved parking lot visualization with stars, glowing lamps, and smooth animations
- **Glass Morphism Design** - Beautiful frosted glass UI components with blur effects
- **Responsive Layout** - Works on desktop and mobile devices
- **Camera Integration** - Support for real camera face capture or virtual avatar mode
- **Live Session Logging** - Real-time event tracking and debugging

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Backend API running on `http://127.0.0.1:8000`

### Installation

```powershell
cd simulator
npm install
```

### Development

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```powershell
npm run build
npm run preview
```

## Usage

1. **Start the Backend** - Ensure the FastAPI backend is running on port 8000
2. **Launch the Simulator** - Run `npm run dev` in the simulator directory
3. **Choose Mode** - Select Camera (face capture) or Virtual avatar mode
4. **Start Scenario** - Click "Start Scenario" to begin the parking lot threat simulation
5. **Take Action** - When the threat gets close, choose a safety action from the panel
6. **View Results** - Monitor stress scores, survival metrics, and coaching prompts in real-time

## Architecture

### Components

- **App.jsx** - Main application logic and state management
- **SceneVisualization.jsx** - Canvas-based parking lot scene with enhanced graphics
- **StatsPanel.jsx** - Real-time stress score, metrics, and coaching display
- **ActionPanel.jsx** - Interactive safety action buttons
- **StressChart.jsx** - Recharts-based stress trend and reaction time visualizations
- **SessionLog.jsx** - Live event logging panel

### Styling

- **Tailwind CSS** - Utility-first CSS framework
- **Custom Theme** - Dark mode optimized with glass morphism effects
- **Animations** - Smooth transitions and pulse effects for engagement

### API Integration

The simulator connects to the GuardianAR backend API:

- `POST /v1/stress/score` - Real-time stress scoring
- `POST /v1/decision/evaluate` - Action evaluation and feedback
- Proxy configured through Vite for CORS handling

## Key Improvements Over Original

1. **Modern Tech Stack** - React + Vite + Tailwind instead of vanilla HTML/JS
2. **Better Visuals** - Enhanced scene with stars, glowing effects, and smooth animations
3. **Interactive Charts** - Real-time stress trends and reaction time graphs
4. **Polished UI** - Glass morphism cards, gradient backgrounds, and hover effects
5. **Better UX** - Clearer action prompts, visual feedback, and responsive design
6. **Developer Experience** - Hot module replacement, modern build tools, and component architecture

## Troubleshooting

### Backend Connection Issues

If the simulator can't connect to the backend:
- Ensure the backend is running on `http://127.0.0.1:8000`
- Check browser console for CORS errors
- Verify the Vite proxy configuration in `vite.config.js`

### Camera Access

If camera doesn't work:
- Check browser permissions
- Ensure HTTPS or localhost (required for camera access)
- Try virtual avatar mode as fallback

### Build Errors

If you encounter build errors:
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again
- Ensure Node.js version is 18+

## Hackathon Demo Tips

1. **Start with Virtual Mode** - More reliable for demos without camera setup
2. **Show the Charts** - Highlight the real-time stress visualization
3. **Demonstrate Adaptive Coaching** - Let the stress level rise to show different coaching prompts
4. **Explain the Tech** - Mention React, Vite, Tailwind, and Recharts
5. **Show the Logs** - Demonstrate the real-time event tracking
