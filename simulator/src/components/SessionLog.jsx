import { ScrollText } from 'lucide-react'

export default function SessionLog({ logs }) {
  return (
    <div className="glass-card">
      <div className="flex items-center gap-2 mb-4">
        <ScrollText className="w-5 h-5 text-text-muted" />
        <span className="font-semibold">Session Log</span>
      </div>
      
      <div className="h-48 overflow-y-auto space-y-2 pr-2">
        {logs.length === 0 ? (
          <div className="text-text-muted text-sm text-center py-8">
            No session events yet
          </div>
        ) : (
          logs.map((log, index) => (
            <div
              key={index}
              className="text-xs p-2 rounded bg-surface2/50 border border-white/5 font-mono"
            >
              <span className="text-text-muted">[{log.timestamp}]</span>{' '}
              <span className={log.error ? 'text-red-400' : 'text-text'}>
                {JSON.stringify(log, null, 0)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
