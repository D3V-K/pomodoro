import { useEffect, useState } from 'react'
import * as bridge from '../../api/bridge'
import type { PomodoroSession } from '../../api/bridge'
import { useTimerStore } from '../../store/timerStore'
import { formatDuration } from '../../lib/format'

interface SessionHistoryListProps {
  taskId: number
}

export function SessionHistoryList({ taskId }: SessionHistoryListProps): React.JSX.Element {
  const [sessions, setSessions] = useState<PomodoroSession[]>([])
  // Phase transitions (a session completing/being abandoned) are the moments the history changes.
  const phase = useTimerStore((s) => s.phase)

  useEffect(() => {
    bridge.listTaskSessions(taskId).then(setSessions)
  }, [taskId, phase])

  if (sessions.length === 0) {
    return <p className="text-sm text-gray-500">No pomodoro sessions logged yet.</p>
  }

  return (
    <ul className="space-y-1.5 max-h-40 overflow-y-auto">
      {sessions.map((s) => (
        <li
          key={s.id}
          className="flex items-center justify-between text-xs text-gray-400 bg-gray-800/60 rounded-lg px-3 py-2"
        >
          <span>{new Date(s.started_at * 1000).toLocaleString()}</span>
          <span className={s.completed ? 'text-gray-300' : 'text-gray-600'}>
            {formatDuration(s.duration_sec)}
            {!s.completed && ' (abandoned)'}
          </span>
        </li>
      ))}
    </ul>
  )
}
