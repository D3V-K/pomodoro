import { useTimerStore } from '../../store/timerStore'
import { useAppStore } from '../../store/appStore'
import * as bridge from '../../api/bridge'
import { continueCycle } from '../../lib/pomodoro'

/**
 * Controls for every phase EXCEPT idle — starting a fresh focus session needs a task to attach
 * it to, so that affordance lives in TaskTimer instead. Renders nothing while idle.
 */
export function TimerControls(): React.JSX.Element | null {
  const store = useTimerStore()
  const { settings } = useAppStore()

  const focusSec = settings?.focus_duration_sec ?? 1500
  const { phase } = store

  const handleReset = async (): Promise<void> => {
    if (store.currentSessionId !== null) {
      await bridge.abandonSession(store.currentSessionId)
    }
    store.reset(focusSec)
  }

  const handleSkipBreak = (): Promise<void> => continueCycle()

  const handleEndCycle = (): void => store.reset(focusSec)

  if (phase === 'idle') return null

  return (
    <div className="flex items-center gap-3">
      {/* Break pending: waiting for user to begin */}
      {(phase === 'pending_break_short' || phase === 'pending_break_long') && (
        <>
          <button
            onClick={() => store.beginBreak()}
            className="px-6 py-2 rounded-full bg-green-700 hover:bg-green-600 text-white font-semibold text-sm transition-colors"
          >
            Start Break
          </button>
          <button
            onClick={handleSkipBreak}
            className="px-4 py-2 rounded-full bg-gray-700 hover:bg-gray-600 text-white font-semibold text-sm transition-colors"
          >
            Skip
          </button>
        </>
      )}

      {/* Break running: skip */}
      {(phase === 'break_short' || phase === 'break_long') && (
        <button
          onClick={handleSkipBreak}
          className="px-6 py-2 rounded-full bg-gray-700 hover:bg-gray-600 text-white font-semibold text-sm transition-colors"
        >
          Skip Break
        </button>
      )}

      {/* Any break: stop the cycle entirely instead of continuing to the next focus session */}
      {(phase === 'pending_break_short' ||
        phase === 'pending_break_long' ||
        phase === 'break_short' ||
        phase === 'break_long') && (
        <button
          onClick={handleEndCycle}
          className="px-4 py-2 rounded-full bg-gray-700 hover:bg-gray-600 text-white font-semibold text-sm transition-colors"
        >
          End
        </button>
      )}

      {/* Focus running: pause */}
      {phase === 'running' && (
        <button
          onClick={() => store.pause()}
          className="px-6 py-2 rounded-full bg-yellow-600 hover:bg-yellow-500 text-white font-semibold text-sm transition-colors"
        >
          Pause
        </button>
      )}

      {/* Focus paused: resume */}
      {phase === 'paused' && (
        <button
          onClick={() => store.resume()}
          className="px-6 py-2 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-colors"
        >
          Resume
        </button>
      )}

      {/* Reset only during active focus */}
      {(phase === 'running' || phase === 'paused') && (
        <button
          onClick={handleReset}
          className="px-4 py-2 rounded-full bg-gray-700 hover:bg-gray-600 text-white font-semibold text-sm transition-colors"
        >
          Reset
        </button>
      )}
    </div>
  )
}
