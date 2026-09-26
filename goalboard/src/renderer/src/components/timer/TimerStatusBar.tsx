import { useTimerStore } from '../../store/timerStore'
import { useBoardStore } from '../../store/boardStore'
import { TimerControls } from './TimerControls'

const PHASE_TEXT: Record<string, string> = {
  running: 'Focus',
  paused: 'Paused',
  pending_break_short: 'Short break — ready when you are',
  pending_break_long: 'Long break — ready when you are',
  break_short: 'Short break',
  break_long: 'Long break'
}

/**
 * Persistent top-bar timer, always mounted (unlike the task dialog) so pause/resume/reset and
 * break transitions stay reachable no matter which task dialog is open or closed.
 */
export function TimerStatusBar(): React.JSX.Element | null {
  const { phase, secondsLeft, currentTaskId } = useTimerStore()
  const task = useBoardStore((s) =>
    currentTaskId === null
      ? null
      : s.categories.flatMap((c) => c.tasks).find((t) => t.id === currentTaskId)
  )

  if (phase === 'idle') return null

  const mm = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, '0')
  const ss = (secondsLeft % 60).toString().padStart(2, '0')

  return (
    <div className="flex items-center gap-4 bg-gray-800 border border-gray-700 rounded-lg pl-4 pr-2 py-1.5">
      <div className="flex flex-col leading-tight">
        <span className="text-xs text-gray-400">
          {PHASE_TEXT[phase]}
          {task ? ` — ${task.title}` : ''}
        </span>
        <span className="font-mono font-semibold text-white tabular-nums">
          {mm}:{ss}
        </span>
      </div>
      <TimerControls />
    </div>
  )
}
