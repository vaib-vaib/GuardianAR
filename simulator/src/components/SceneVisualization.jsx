import { useRef, useEffect, useState } from 'react'
import { cn } from '../lib/utils'

export default function SceneVisualization({ mode, threatProgress, stressZone, scenarioRunning, promptActive, promptStartedAt, videoRef, onAction }) {
  const canvasRef = useRef(null)
  const [clickableZones, setClickableZones] = useState([])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animationFrame

    const render = () => {
      const w = canvas.width
      const h = canvas.height
      ctx.clearRect(0, 0, w, h)

      // Draw enhanced parking lot with cars
      drawParkingLot(ctx, w, h)
      
      // Draw user
      drawUser(ctx, w, h, mode, videoRef)
      
      // Draw threat
      if (scenarioRunning) {
        drawThreat(ctx, w, h, threatProgress)
      }
      
      // Draw safe route
      drawSafeRoute(ctx, w, h, stressZone)
      
      // Draw AR action zones when prompt is active
      if (promptActive) {
        const zones = drawActionZones(ctx, w, h, stressZone)
        setClickableZones(zones)
      } else {
        setClickableZones([])
      }
      
      // Draw prompt overlay
      if (promptActive) {
        drawPromptOverlay(ctx, w, h, promptStartedAt)
      }

      animationFrame = requestAnimationFrame(render)
    }

    render()
    return () => cancelAnimationFrame(animationFrame)
  }, [mode, threatProgress, stressZone, scenarioRunning, promptActive, promptStartedAt, videoRef])

  const handleCanvasClick = (e) => {
    if (!promptActive || !onAction) return
    
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    const x = (e.clientX - rect.left) * scaleX
    const y = (e.clientY - rect.top) * scaleY

    for (const zone of clickableZones) {
      const dx = x - zone.x
      const dy = y - zone.y
      const distance = Math.sqrt(dx * dx + dy * dy)
      if (distance < zone.radius) {
        onAction(zone.action)
        break
      }
    }
  }

  return (
    <div className="relative rounded-xl overflow-hidden bg-surface2 border border-white/10">
      <canvas
        ref={canvasRef}
        width={960}
        height={540}
        className="w-full aspect-video cursor-crosshair"
        onClick={handleCanvasClick}
      />
      <video 
        ref={videoRef} 
        autoPlay 
        muted 
        playsInline 
        className="absolute top-4 right-4 w-32 h-24 rounded-lg border-2 border-primary/50 object-cover"
      />
      <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center text-xs text-text-muted bg-black/50 backdrop-blur-sm rounded-lg px-4 py-2">
        <span>Mode: {mode === 'camera' ? 'Camera Face Capture' : 'Virtual Avatar'}</span>
        <span>Zone: {stressZone.toUpperCase()}</span>
        <span>Scenario: {scenarioRunning ? 'Active' : 'Idle'}</span>
      </div>
      {promptActive && (
        <div className="absolute top-4 left-4 bg-primary/90 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse">
          Click on highlighted zones to take action!
        </div>
      )}
    </div>
  )
}

function drawParkingLot(ctx, w, h) {
  // Enhanced sky with gradient
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.52)
  sky.addColorStop(0, '#0f172a')
  sky.addColorStop(0.5, '#1e293b')
  sky.addColorStop(1, '#334155')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h * 0.52)

  // Stars
  for (let i = 0; i < 50; i++) {
    const x = Math.random() * w
    const y = Math.random() * h * 0.4
    const size = Math.random() * 2
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.8})`
    ctx.beginPath()
    ctx.arc(x, y, size, 0, Math.PI * 2)
    ctx.fill()
  }

  // Ground with texture
  const ground = ctx.createLinearGradient(0, h * 0.52, 0, h)
  ground.addColorStop(0, '#1e293b')
  ground.addColorStop(0.5, '#0f172a')
  ground.addColorStop(1, '#020617')
  ctx.fillStyle = ground
  ctx.fillRect(0, h * 0.52, w, h * 0.48)

  // Parking lines
  for (let i = 0; i < 8; i++) {
    const x = i * (w / 7)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x, h * 0.54)
    ctx.lineTo(x + 34, h * 0.98)
    ctx.stroke()
  }

  // Center line with glow
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.8)'
  ctx.lineWidth = 4
  ctx.setLineDash([18, 12])
  ctx.shadowColor = 'rgba(251, 191, 36, 0.5)'
  ctx.shadowBlur = 10
  ctx.beginPath()
  ctx.moveTo(0, h * 0.66)
  ctx.lineTo(w, h * 0.66)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.shadowBlur = 0

  // Buildings with windows
  ctx.fillStyle = 'rgba(15, 23, 42, 0.95)'
  ctx.fillRect(60, h * 0.42, 180, 95)
  ctx.fillRect(w - 260, h * 0.40, 200, 115)

  // Windows
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 2; j++) {
      ctx.fillStyle = Math.random() > 0.3 ? 'rgba(251, 191, 36, 0.3)' : 'rgba(30, 41, 59, 0.8)'
      ctx.fillRect(75 + i * 50, h * 0.45 + j * 35, 30, 25)
    }
  }

  // Draw parked cars
  drawCar(ctx, w * 0.15, h * 0.72, 0.8, '#3b82f6')
  drawCar(ctx, w * 0.35, h * 0.75, 0.9, '#ef4444')
  drawCar(ctx, w * 0.65, h * 0.73, 0.85, '#10b981')
  drawCar(ctx, w * 0.85, h * 0.76, 0.75, '#f59e0b')

  // Enhanced lamps with glow
  drawLamp(ctx, 90, h * 0.24, h)
  drawLamp(ctx, w - 110, h * 0.20, h)
}

function drawCar(ctx, x, y, scale, color) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)

  // Car body
  ctx.fillStyle = color
  ctx.shadowColor = color
  ctx.shadowBlur = 10
  ctx.beginPath()
  ctx.roundRect(-40, -15, 80, 30, 5)
  ctx.fill()
  ctx.shadowBlur = 0

  // Car roof
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.roundRect(-25, -25, 50, 15, 3)
  ctx.fill()

  // Windows
  ctx.fillStyle = 'rgba(100, 150, 200, 0.6)'
  ctx.fillRect(-20, -23, 18, 11)
  ctx.fillRect(2, -23, 18, 11)

  // Wheels
  ctx.fillStyle = '#1e293b'
  ctx.beginPath()
  ctx.arc(-25, 15, 8, 0, Math.PI * 2)
  ctx.arc(25, 15, 8, 0, Math.PI * 2)
  ctx.fill()

  // Headlights/taillights
  ctx.fillStyle = '#fef3c7'
  ctx.beginPath()
  ctx.arc(38, -5, 3, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#ef4444'
  ctx.beginPath()
  ctx.arc(-38, -5, 3, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

function drawLamp(ctx, x, yTop, h) {
  // Pole
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(x, yTop)
  ctx.lineTo(x, h * 0.62)
  ctx.stroke()

  // Enhanced glow
  const glow = ctx.createRadialGradient(x, yTop, 8, x, yTop, 90)
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.7)')
  glow.addColorStop(0.5, 'rgba(251, 191, 36, 0.3)')
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)')
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(x, yTop, 90, 0, Math.PI * 2)
  ctx.fill()

  // Light source
  ctx.fillStyle = 'rgba(253, 224, 71, 0.9)'
  ctx.shadowColor = 'rgba(253, 224, 71, 0.8)'
  ctx.shadowBlur = 20
  ctx.beginPath()
  ctx.arc(x, yTop, 12, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowBlur = 0
}

function drawUser(ctx, w, h, mode, videoRef) {
  const cx = w * 0.5
  const cy = h * 0.78
  const radius = Math.min(w, h) * 0.14

  if (mode === 'camera' && videoRef.current && videoRef.current.readyState >= 2) {
    const video = videoRef.current
    let sx = video.videoWidth * 0.34
    let sy = video.videoHeight * 0.2
    let sw = video.videoWidth * 0.32
    let sh = video.videoHeight * 0.42

    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, radius, 0, Math.PI * 2)
    ctx.closePath()
    ctx.clip()
    ctx.filter = 'contrast(1.06) brightness(1.03)'
    ctx.drawImage(video, sx, sy, sw, sh, cx - radius, cy - radius, radius * 2, radius * 2)
    ctx.restore()

    // Enhanced border with glow
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.9)'
    ctx.lineWidth = 4
    ctx.shadowColor = 'rgba(59, 130, 246, 0.5)'
    ctx.shadowBlur = 15
    ctx.beginPath()
    ctx.arc(cx, cy, radius + 2, 0, Math.PI * 2)
    ctx.stroke()
    ctx.shadowBlur = 0
  } else {
    // Virtual avatar - enhanced
    ctx.fillStyle = '#1e293b'
    ctx.beginPath()
    ctx.arc(cx, cy - radius * 0.4, radius * 0.45, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillRect(cx - radius * 0.45, cy - radius * 0.05, radius * 0.9, radius * 0.95)

    // Glow effect
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.9)'
    ctx.lineWidth = 4
    ctx.shadowColor = 'rgba(59, 130, 246, 0.5)'
    ctx.shadowBlur = 15
    ctx.beginPath()
    ctx.arc(cx, cy, radius + 2, 0, Math.PI * 2)
    ctx.stroke()
    ctx.shadowBlur = 0

    ctx.fillStyle = 'rgba(59, 130, 246, 0.9)'
    ctx.font = 'bold 16px system-ui'
    ctx.textAlign = 'center'
    ctx.fillText('YOU', cx, cy + radius + 20)
  }
}

function drawThreat(ctx, w, h, progress) {
  const p = progress
  const x = w * (0.86 - p * 0.42)
  const y = h * (0.61 - p * 0.1)
  const radius = 25 + p * 25

  // Pulsing effect - more aggressive
  const pulse = Math.sin(Date.now() / 150) * 8
  const shake = Math.sin(Date.now() / 80) * 3

  // Danger aura
  const auraGradient = ctx.createRadialGradient(x, y, radius, x, y, radius + 40 + pulse)
  auraGradient.addColorStop(0, p > 0.75 ? 'rgba(239, 68, 68, 0.4)' : 'rgba(245, 158, 11, 0.3)')
  auraGradient.addColorStop(1, 'rgba(239, 68, 68, 0)')
  ctx.fillStyle = auraGradient
  ctx.beginPath()
  ctx.arc(x + shake, y, radius + 40 + pulse, 0, Math.PI * 2)
  ctx.fill()

  // Draw skull icon
  ctx.save()
  ctx.translate(x + shake, y)
  ctx.scale((radius) / 30, (radius) / 30)
  
  // Skull base
  ctx.fillStyle = p > 0.75 ? '#dc2626' : '#f97316'
  ctx.shadowColor = p > 0.75 ? '#dc2626' : '#f97316'
  ctx.shadowBlur = 15
  
  // Skull shape
  ctx.beginPath()
  ctx.arc(0, 0, 25, 0, Math.PI * 2)
  ctx.fill()
  
  // Eye sockets
  ctx.fillStyle = '#0f172a'
  ctx.shadowBlur = 0
  ctx.beginPath()
  ctx.ellipse(-8, -5, 8, 10, 0, 0, Math.PI * 2)
  ctx.ellipse(8, -5, 8, 10, 0, 0, Math.PI * 2)
  ctx.fill()
  
  // Nose
  ctx.beginPath()
  ctx.moveTo(0, 2)
  ctx.lineTo(-5, 12)
  ctx.lineTo(5, 12)
  ctx.closePath()
  ctx.fill()
  
  // Teeth/jaw
  ctx.fillStyle = '#0f172a'
  for (let i = -3; i <= 3; i++) {
    ctx.fillRect(i * 6 - 2, 15, 4, 8)
  }
  
  ctx.restore()

  // Warning label
  ctx.fillStyle = p > 0.75 ? '#ef4444' : '#f59e0b'
  ctx.font = 'bold 14px system-ui'
  ctx.textAlign = 'center'
  ctx.shadowColor = ctx.fillStyle
  ctx.shadowBlur = 10
  ctx.fillText('⚠️ THREAT', x + shake, y + radius + 25)
  ctx.shadowBlur = 0

  // Connection line to user - more aggressive
  const userX = w * 0.5
  const userY = h * 0.78

  ctx.strokeStyle = p > 0.75 ? 'rgba(239, 68, 68, 0.9)' : 'rgba(245, 158, 11, 0.8)'
  ctx.lineWidth = 4
  ctx.setLineDash([8, 4])
  ctx.shadowColor = ctx.strokeStyle
  ctx.shadowBlur = 10
  ctx.beginPath()
  ctx.moveTo(x + shake, y)
  ctx.lineTo(userX, userY)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.shadowBlur = 0
}

function drawSafeRoute(ctx, w, h, zone) {
  const color = zone === 'critical' ? '#ef4444' : zone === 'elevated' ? '#f59e0b' : '#10b981'
  const endX = zone === 'critical' ? w * 0.08 : zone === 'elevated' ? w * 0.2 : w * 0.3
  const endY = zone === 'critical' ? h * 0.14 : zone === 'elevated' ? h * 0.27 : h * 0.34

  // Enhanced route with glow
  ctx.strokeStyle = color
  ctx.lineWidth = 5
  ctx.shadowColor = color
  ctx.shadowBlur = 15
  ctx.setLineDash([14, 10])
  ctx.beginPath()
  ctx.moveTo(w * 0.5, h * 0.78)
  ctx.quadraticCurveTo(w * 0.4, h * 0.54, endX, endY)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.shadowBlur = 0

  // End point with glow
  ctx.fillStyle = color
  ctx.shadowColor = color
  ctx.shadowBlur = 20
  ctx.beginPath()
  ctx.arc(endX, endY, 9, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowBlur = 0

  // Safe zone label
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
  ctx.font = 'bold 12px system-ui'
  ctx.textAlign = 'center'
  ctx.fillText('SAFE ZONE', endX, endY - 15)
}

function drawActionZones(ctx, w, h, stressZone) {
  const zones = []
  const pulse = Math.sin(Date.now() / 300) * 5
  
  // Zone 1: Step Back (behind user)
  const stepBackX = w * 0.5
  const stepBackY = h * 0.88
  ctx.strokeStyle = '#3b82f6'
  ctx.lineWidth = 3
  ctx.shadowColor = '#3b82f6'
  ctx.shadowBlur = 15 + pulse
  ctx.beginPath()
  ctx.arc(stepBackX, stepBackY, 35 + pulse, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = 'rgba(59, 130, 246, 0.2)'
  ctx.fill()
  ctx.shadowBlur = 0
  
  ctx.fillStyle = '#3b82f6'
  ctx.font = 'bold 12px system-ui'
  ctx.textAlign = 'center'
  ctx.fillText('⬅️ STEP BACK', stepBackX, stepBackY + 5)
  zones.push({ x: stepBackX, y: stepBackY, radius: 40, action: 'step_back' })
  
  // Zone 2: Move to Light (near lamp)
  const lightX = w * 0.12
  const lightY = h * 0.28
  ctx.strokeStyle = '#f59e0b'
  ctx.lineWidth = 3
  ctx.shadowColor = '#f59e0b'
  ctx.shadowBlur = 15 + pulse
  ctx.beginPath()
  ctx.arc(lightX, lightY, 30 + pulse, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = 'rgba(245, 158, 11, 0.2)'
  ctx.fill()
  ctx.shadowBlur = 0
  
  ctx.fillStyle = '#f59e0b'
  ctx.font = 'bold 11px system-ui'
  ctx.textAlign = 'center'
  ctx.fillText('💡 LIGHT', lightX, lightY + 5)
  zones.push({ x: lightX, y: lightY, radius: 35, action: 'move_to_light' })
  
  // Zone 3: Seek Help (near building)
  const helpX = w * 0.88
  const helpY = h * 0.32
  ctx.strokeStyle = '#10b981'
  ctx.lineWidth = 3
  ctx.shadowColor = '#10b981'
  ctx.shadowBlur = 15 + pulse
  ctx.beginPath()
  ctx.arc(helpX, helpY, 30 + pulse, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = 'rgba(16, 185, 129, 0.2)'
  ctx.fill()
  ctx.shadowBlur = 0
  
  ctx.fillStyle = '#10b981'
  ctx.font = 'bold 11px system-ui'
  ctx.textAlign = 'center'
  ctx.fillText('📞 HELP', helpX, helpY + 5)
  zones.push({ x: helpX, y: helpY, radius: 35, action: 'seek_help' })
  
  // Zone 4: Run to Exit (top left safe zone)
  const exitX = w * 0.15
  const exitY = h * 0.18
  ctx.strokeStyle = '#ef4444'
  ctx.lineWidth = 3
  ctx.shadowColor = '#ef4444'
  ctx.shadowBlur = 15 + pulse
  ctx.beginPath()
  ctx.arc(exitX, exitY, 30 + pulse, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = 'rgba(239, 68, 68, 0.2)'
  ctx.fill()
  ctx.shadowBlur = 0
  
  ctx.fillStyle = '#ef4444'
  ctx.font = 'bold 11px system-ui'
  ctx.textAlign = 'center'
  ctx.fillText('🚪 EXIT', exitX, exitY + 5)
  zones.push({ x: exitX, y: exitY, radius: 35, action: 'run_to_exit' })
  
  return zones
}

function drawPromptOverlay(ctx, w, h, promptStartedAt) {
  const secondsLeft = Math.max(0, 6 - Math.floor((Date.now() - promptStartedAt) / 1000))
  
  // Background with blur effect
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)'
  ctx.fillRect(w * 0.22, h * 0.04, w * 0.56, 58)
  
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.5)'
  ctx.lineWidth = 2
  ctx.strokeRect(w * 0.22, h * 0.04, w * 0.56, 58)

  // Timer circle
  const timerX = w * 0.28
  const timerY = h * 0.07
  const timerRadius = 18
  
  ctx.strokeStyle = secondsLeft <= 2 ? '#ef4444' : secondsLeft <= 4 ? '#f59e0b' : '#10b981'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(timerX, timerY, timerRadius, 0, (secondsLeft / 6) * Math.PI * 2)
  ctx.stroke()

  ctx.fillStyle = secondsLeft <= 2 ? '#ef4444' : secondsLeft <= 4 ? '#f59e0b' : '#10b981'
  ctx.font = 'bold 16px system-ui'
  ctx.textAlign = 'center'
  ctx.fillText(secondsLeft, timerX, timerY + 5)

  // Prompt text
  ctx.fillStyle = '#f8fafc'
  ctx.font = 'bold 18px system-ui'
  ctx.textAlign = 'center'
  ctx.fillText('Click highlighted zones!', w * 0.5, h * 0.08)
}
