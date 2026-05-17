import { useState, useEffect, useRef } from 'react'
import { Shield, Activity, Zap, AlertTriangle, Play, RotateCcw, Camera, User, TrendingUp, Clock, Target } from 'lucide-react'
import SceneVisualization from './components/SceneVisualization'
import StatsPanel from './components/StatsPanel'
import StressChart from './components/StressChart'
import SessionLog from './components/SessionLog'
import { cn } from './lib/utils'

const BASE_URL = 'http://127.0.0.1:8000'

function App() {
  const [sessionId] = useState(() => `sim-${Date.now()}`)
  const [mode, setMode] = useState('virtual')
  const [scenarioRunning, setScenarioRunning] = useState(false)
  const [threatProgress, setThreatProgress] = useState(0)
  const [stressScore, setStressScore] = useState(50)
  const [stressZone, setStressZone] = useState('N/A')
  const [coachingPrompt, setCoachingPrompt] = useState('Start scenario to begin training loop.')
  const [promptActive, setPromptActive] = useState(false)
  const [promptStartedAt, setPromptStartedAt] = useState(0)
  const [scenarioStartedAt, setScenarioStartedAt] = useState(0)
  const [actionTaken, setActionTaken] = useState(false)
  const [responseDelay, setResponseDelay] = useState(700)
  const [cameraEnabled, setCameraEnabled] = useState(false)
  const [logs, setLogs] = useState([])
  const [metrics, setMetrics] = useState({
    survival: '-',
    deescalation: '-',
    recovery: '-'
  })
  const [stressHistory, setStressHistory] = useState([])
  const [reactionTimes, setReactionTimes] = useState([])
  
  const videoRef = useRef(null)
  const nextStressAtRef = useRef(0)

  const addLog = (entry) => {
    setLogs(prev => [...prev, { timestamp: new Date().toLocaleTimeString(), ...entry }])
  }

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

  const sampleFrame = () => {
    const proximity = threatProgress
    const promptDelay = promptActive ? Date.now() - promptStartedAt : 600

    const faceTension = clamp(0.35 + proximity * 0.5 + (Math.random() * 0.18 - 0.09), 0, 1)
    const voiceTremor = clamp(0.2 + proximity * 0.45 + (Math.random() * 0.2 - 0.08), 0, 1)
    const gazeStability = clamp(0.9 - proximity * 0.45 + (Math.random() * 0.15 - 0.08), 0, 1)
    const postureConfidence = clamp(0.82 - proximity * 0.4 + (Math.random() * 0.16 - 0.08), 0, 1)
    const responseDelayMs = clamp(promptDelay + Math.floor(Math.random() * 180 - 90), 250, 2500)

    setResponseDelay(responseDelayMs)

    return {
      timestamp_ms: Date.now(),
      face_tension: +faceTension.toFixed(3),
      voice_tremor: +voiceTremor.toFixed(3),
      gaze_stability: +gazeStability.toFixed(3),
      response_delay_ms: responseDelayMs,
      posture_confidence: +postureConfidence.toFixed(3)
    }
  }

  const runStressCheck = async () => {
    try {
      const frames = [sampleFrame(), sampleFrame(), sampleFrame()]
      const payload = {
        session_id: sessionId,
        scenario: 'parking_lot_night',
        threat_level: threatProgress > 0.7 ? 'high' : 'medium',
        recent_frames: frames
      }

      const res = await fetch(`${BASE_URL}/v1/stress/score`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (!res.ok) throw new Error(`API ${res.status}`)

      const data = await res.json()
      setStressScore(data.stress_score)
      setStressZone(data.stress_zone)
      setCoachingPrompt(data.coaching_prompt)
      
      setStressHistory(prev => [...prev.slice(-19), { time: Date.now(), score: data.stress_score }])
      
      addLog({ type: 'stress', data })
    } catch (err) {
      addLog({ error: err.message })
    }
  }

  const evaluateAction = async (action) => {
    try {
      const elapsedSec = promptStartedAt ? (Date.now() - promptStartedAt) / 1000 : 2.3

      const payload = {
        session_id: sessionId,
        scenario: 'parking_lot_night',
        threat_level: threatProgress > 0.7 ? 'high' : 'medium',
        stress_score: stressScore,
        action,
        elapsed_seconds: +elapsedSec.toFixed(2)
      }

      const res = await fetch(`${BASE_URL}/v1/decision/evaluate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (!res.ok) throw new Error(`API ${res.status}`)

      const data = await res.json()
      setMetrics({
        survival: data.survival_score,
        deescalation: data.deescalation_score,
        recovery: data.panic_recovery_score
      })
      setCoachingPrompt(data.feedback)
      
      setReactionTimes(prev => [...prev.slice(-9), { time: Date.now(), value: elapsedSec }])
      
      setActionTaken(true)
      setPromptActive(false)
      
      addLog({ type: 'decision', action, elapsed_seconds: +elapsedSec.toFixed(2), data })
    } catch (err) {
      addLog({ error: err.message })
    }
  }

  const startScenario = () => {
    setScenarioRunning(true)
    setActionTaken(false)
    setPromptActive(false)
    setThreatProgress(0)
    setScenarioStartedAt(Date.now())
    nextStressAtRef.current = Date.now() + 1200
    setCoachingPrompt('Scan your surroundings. Threat detected at distance.')
    setStressHistory([])
    setReactionTimes([])
    addLog({ type: 'scenario', message: 'Scenario started' })
  }

  const resetScenario = () => {
    setScenarioRunning(false)
    setPromptActive(false)
    setActionTaken(false)
    setThreatProgress(0)
    setStressScore(50)
    setStressZone('N/A')
    setCoachingPrompt('Start scenario to begin training loop.')
    setMetrics({ survival: '-', deescalation: '-', recovery: '-' })
    addLog({ type: 'scenario', message: 'Reset complete' })
  }

  const enableCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      setMode('camera')
      setCameraEnabled(true)
      addLog({ type: 'mode', message: 'Camera face capture enabled' })
    } catch (err) {
      addLog({ error: 'Camera access denied/unavailable', detail: err.message })
    }
  }

  const useVirtual = () => {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop())
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setMode('virtual')
    setCameraEnabled(false)
    addLog({ type: 'mode', message: 'Virtual avatar mode enabled' })
  }

  useEffect(() => {
    const interval = setInterval(() => {
      if (!scenarioRunning) return

      const elapsed = (Date.now() - scenarioStartedAt) / 1000
      setThreatProgress(clamp(elapsed / 10, 0, 1))

      if (Date.now() >= nextStressAtRef.current) {
        nextStressAtRef.current = Date.now() + 1800
        runStressCheck()
      }

      if (threatProgress >= 0.55 && !promptActive && !actionTaken) {
        setPromptActive(true)
        setPromptStartedAt(Date.now())
        setCoachingPrompt('Threat is close. Choose your next move now.')
        addLog({ type: 'prompt', message: 'Action required' })
      }

      if (promptActive && Date.now() - promptStartedAt > 6200 && !actionTaken) {
        setPromptActive(false)
        setCoachingPrompt('Delay detected. Train faster escape decisions under pressure.')
        addLog({ type: 'prompt', message: 'No action selected in time' })
      }

      if (threatProgress >= 1) {
        setScenarioRunning(false)
        if (!actionTaken) {
          setCoachingPrompt('Scenario ended without action. Repeat and choose a safety action earlier.')
        }
        addLog({ type: 'scenario', message: 'Scenario ended' })
      }
    }, 180)

    return () => clearInterval(interval)
  }, [scenarioRunning, threatProgress, promptActive, actionTaken, promptStartedAt])

  const getZoneColor = (zone) => {
    switch (zone) {
      case 'calm': return 'success'
      case 'elevated': return 'warning'
      case 'critical': return 'danger'
      default: return 'primary'
    }
  }

  const zoneColor = getZoneColor(stressZone)

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-surface to-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-primary/20 rounded-xl">
              <Shield className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                GuardianAR
              </h1>
              <p className="text-text-muted">AR Safety Training Simulator</p>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Scene */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  <span className="font-semibold">Interactive Scenario</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-text-muted" />
                  <span className="text-text-muted">
                    {scenarioRunning ? `${((Date.now() - scenarioStartedAt) / 1000).toFixed(1)}s` : '--'}
                  </span>
                </div>
              </div>
              
              <SceneVisualization
                mode={mode}
                threatProgress={threatProgress}
                stressZone={stressZone}
                scenarioRunning={scenarioRunning}
                promptActive={promptActive}
                promptStartedAt={promptStartedAt}
                videoRef={videoRef}
                onAction={evaluateAction}
              />
              
              {/* Control Buttons */}
              <div className="flex flex-wrap gap-3 mt-4">
                <button
                  onClick={enableCamera}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all",
                    mode === 'camera' ? "bg-primary text-white" : "bg-surface2 hover:bg-surface2/80"
                  )}
                >
                  <Camera className="w-4 h-4" />
                  Camera
                </button>
                <button
                  onClick={useVirtual}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all",
                    mode === 'virtual' ? "bg-primary text-white" : "bg-surface2 hover:bg-surface2/80"
                  )}
                >
                  <User className="w-4 h-4" />
                  Virtual
                </button>
                <button
                  onClick={startScenario}
                  disabled={scenarioRunning}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  <Play className="w-4 h-4" />
                  Start Scenario
                </button>
                <button
                  onClick={resetScenario}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium bg-surface2 hover:bg-surface2/80 transition-all"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Right Column - Stats */}
          <div className="space-y-6">
            <StatsPanel
              stressScore={stressScore}
              stressZone={stressZone}
              zoneColor={zoneColor}
              metrics={metrics}
              coachingPrompt={coachingPrompt}
            />

            <StressChart
              stressHistory={stressHistory}
              reactionTimes={reactionTimes}
            />

            <SessionLog logs={logs} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
