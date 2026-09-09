import { useTimerStore, TimerPhase } from '../../store/timerStore'

const LABELS: Record<TimerPhase, string> = {
  idle: 'Ready',
  running: 'Focus',
  paused: 'Paused',
  pending_break_short: 'Short Break',
  pending_break_long: 'Long Break',
  break_short: 'Short Break',
  break_long: 'Long Break'
}

const COLORS: Record<TimerPhase, string> = {
  idle: 'text-gray-400',
  running: 'text-red-400',
  paused: 'text-yellow-400',
  pending_break_short: 'text-green-500',
  pending_break_long: 'text-emerald-500',
  break_short: 'text-green-400',
  break_long: 'text-emerald-400'
}

export function SessionPhaseLabel(): React.JSX.Element {
  const phase = useTimerStore((s) => s.phase)
  const completedPomodoros = useTimerStore((s) => s.completedPomodoros)

  const isPending = phase === 'pending_break_short' || phase === 'pending_break_long'

  return (
    <div className="flex flex-col items-center gap-1">
      <span className={`text-sm font-semibold uppercase tracking-widest ${COLORS[phase]}`}>
        {LABELS[phase]}
      </span>
      <span className="text-xs text-gray-500">
        {isPending
          ? 'Press Start Break when ready'
          : `${completedPomodoros} session${completedPomodoros !== 1 ? 's' : ''} completed today`}
      </span>
    </div>
  )
}
