import { useTimerStore } from '../../store/timerStore'

const RADIUS = 90
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const STROKE_COLORS: Record<string, string> = {
  idle: '#6366f1',
  running: '#ef4444',
  paused: '#eab308',
  pending_break_short: '#16a34a',
  pending_break_long: '#059669',
  break_short: '#22c55e',
  break_long: '#10b981'
}

interface TimerDisplayProps {
  size?: number
}

export function TimerDisplay({ size = 220 }: TimerDisplayProps): React.JSX.Element {
  const { secondsLeft, totalSeconds, phase } = useTimerStore()

  const progress = totalSeconds > 0 ? secondsLeft / totalSeconds : 1
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress)

  const mm = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, '0')
  const ss = (secondsLeft % 60).toString().padStart(2, '0')
  const strokeColor = STROKE_COLORS[phase] ?? '#6366f1'
  const half = size / 2

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        className="absolute top-0 left-0 -rotate-90"
        width={size}
        height={size}
        viewBox="0 0 220 220"
      >
        {/* Track */}
        <circle cx="110" cy="110" r={RADIUS} fill="none" stroke="#1f2937" strokeWidth="8" />
        {/* Progress arc */}
        <circle
          cx="110"
          cy="110"
          r={RADIUS}
          fill="none"
          stroke={strokeColor}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }}
        />
      </svg>
      <span
        className="relative z-10 font-mono font-bold text-white tabular-nums"
        style={{ fontSize: half * 0.45 }}
      >
        {mm}:{ss}
      </span>
    </div>
  )
}
