import { Activity, Shield, AlertTriangle, Zap, MessageSquare } from 'lucide-react'
import { cn } from '../lib/utils'

export default function StatsPanel({ stressScore, stressZone, zoneColor, metrics, coachingPrompt }) {
  const getZoneGradient = (color) => {
    switch (color) {
      case 'success': return 'from-emerald-500/20 to-emerald-500/5'
      case 'warning': return 'from-amber-500/20 to-amber-500/5'
      case 'danger': return 'from-red-500/20 to-red-500/5'
      default: return 'from-blue-500/20 to-blue-500/5'
    }
  }

  const getZoneTextColor = (color) => {
    switch (color) {
      case 'success': return 'text-emerald-400'
      case 'warning': return 'text-amber-400'
      case 'danger': return 'text-red-400'
      default: return 'text-blue-400'
    }
  }

  const getZoneBorderColor = (color) => {
    switch (color) {
      case 'success': return 'border-emerald-500/30'
      case 'warning': return 'border-amber-500/30'
      case 'danger': return 'border-red-500/30'
      default: return 'border-blue-500/30'
    }
  }

  return (
    <div className="space-y-4">
      {/* Stress Score Card */}
      <div className={cn(
        "glass-card bg-gradient-to-br",
        getZoneGradient(zoneColor),
        getZoneBorderColor(zoneColor)
      )}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Activity className={cn("w-5 h-5", getZoneTextColor(zoneColor))} />
            <span className="text-sm font-medium text-text-muted">Stress Score</span>
          </div>
          <span className={cn(
            "px-3 py-1 rounded-full text-xs font-bold uppercase",
            getZoneTextColor(zoneColor),
            `bg-${zoneColor}-500/10`
          )}>
            {stressZone}
          </span>
        </div>
        <div className="text-4xl font-bold mb-2">{stressScore}</div>
        <div className="w-full bg-surface2 rounded-full h-2">
          <div
            className={cn(
              "h-2 rounded-full transition-all duration-500",
              zoneColor === 'success' ? 'bg-emerald-500' : zoneColor === 'warning' ? 'bg-amber-500' : zoneColor === 'danger' ? 'bg-red-500' : 'bg-blue-500'
            )}
            style={{ width: `${stressScore}%` }}
          />
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-3 gap-3">
        <MetricCard
          icon={Shield}
          label="Survival"
          value={metrics.survival}
          color="blue"
        />
        <MetricCard
          icon={AlertTriangle}
          label="De-escalation"
          value={metrics.deescalation}
          color="purple"
        />
        <MetricCard
          icon={Zap}
          label="Recovery"
          value={metrics.recovery}
          color="cyan"
        />
      </div>

      {/* Coaching Prompt */}
      <div className="glass-card">
        <div className="flex items-center gap-2 mb-3">
          <MessageSquare className="w-5 h-5 text-primary" />
          <span className="text-sm font-medium text-text-muted">Adaptive Coaching</span>
        </div>
        <p className="text-sm leading-relaxed text-text">{coachingPrompt}</p>
      </div>
    </div>
  )
}

function MetricCard({ icon: Icon, label, value, color }) {
  const colorClasses = {
    blue: 'text-blue-400 bg-blue-500/10',
    purple: 'text-purple-400 bg-purple-500/10',
    cyan: 'text-cyan-400 bg-cyan-500/10',
  }

  return (
    <div className="glass-card p-4 text-center">
      <div className={cn("inline-flex p-2 rounded-lg mb-2", colorClasses[color])}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="text-2xl font-bold mb-1">{value}</div>
      <div className="text-xs text-text-muted">{label}</div>
    </div>
  )
}
