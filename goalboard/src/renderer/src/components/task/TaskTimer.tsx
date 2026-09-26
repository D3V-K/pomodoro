import { useTimerStore } from '../../store/timerStore'
import { useAppStore } from '../../store/appStore'
import { SessionPhaseLabel } from '../timer/SessionPhaseLabel'
import { TimerDisplay } from '../timer/TimerDisplay'
import { TimerControls } from '../timer/TimerControls'
import * as bridge from '../../api/bridge'
import type { BoardTask } from '../../api/bridge'
import { formatDuration } from '../../lib/format'

interface TaskTimerProps {
  task: BoardTask
  timerEnabled: boolean
}

export function TaskTimer({ task, timerEnabled }: TaskTimerProps): React.JSX.Element | null {
  const store = useTimerStore()
  const { settings } = useAppStore()

  if (!timerEnabled) return null

  const isThisTaskActive = store.currentTaskId === task.id
  const canStart = store.phase === 'idle'
  const isBusyElsewhere = !canStart && !isThisTaskActive

  const handleStart = async (): Promise<void> => {
    const focusSec = settings?.focus_duration_sec ?? 1500
    const { id } = await bridge.startSession(task.id, focusSec)
    store.start(focusSec, id, task.id)
  }

  if (isThisTaskActive) {
    return (
      <div className="flex flex-col items-center gap-4 py-2">
        <SessionPhaseLabel />
        <TimerDisplay size={160} />
        <TimerControls />
      </div>
    )
  }

  if (isBusyElsewhere) {
    return (
      <p className="text-center text-sm text-gray-500 py-4">
        A pomodoro is already in progress elsewhere. Finish or reset it before starting one here.
      </p>
    )
  }

  return (
    <div className="flex flex-col items-center gap-2 py-2">
      {task.total_seconds > 0 && (
        <span className="text-xs text-gray-500">{formatDuration(task.total_seconds)} logged</span>
      )}
      <button
        onClick={handleStart}
        className="px-6 py-2 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-colors"
      >
        Start Pomodoro
      </button>
    </div>
  )
}
