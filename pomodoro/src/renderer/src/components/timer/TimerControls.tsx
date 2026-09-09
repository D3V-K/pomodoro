import { useTimerStore } from '../../store/timerStore'
import { useAppStore } from '../../store/appStore'
import * as bridge from '../../api/bridge'

export function TimerControls(): React.JSX.Element {
  const store = useTimerStore()
  const { settings, activeProjectId } = useAppStore()

  const focusSec = settings?.focus_duration_sec ?? 1500
  const { phase } = store

  const handleStart = async (): Promise<void> => {
    const { id } = await bridge.startSession(activeProjectId, focusSec)
    store.start(focusSec, id)
  }

  const handleReset = async (): Promise<void> => {
    if (store.currentSessionId !== null) {
      await bridge.abandonSession(store.currentSessionId)
    }
    store.reset(focusSec)
  }

  const handleSkipBreak = (): void => store.reset(focusSec)

  return (
    <div className="flex items-center gap-3 mt-6">
      {/* Focus: idle → start session */}
      {phase === 'idle' && (
        <button
          onClick={handleStart}
          className="px-8 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-colors"
        >
          Start
        </button>
      )}

      {/* Break pending: waiting for user to begin */}
      {(phase === 'pending_break_short' || phase === 'pending_break_long') && (
        <>
          <button
            onClick={() => store.beginBreak()}
            className="px-8 py-2.5 rounded-full bg-green-700 hover:bg-green-600 text-white font-semibold text-sm transition-colors"
          >
            Start Break
          </button>
          <button
            onClick={handleSkipBreak}
            className="px-5 py-2.5 rounded-full bg-gray-700 hover:bg-gray-600 text-white font-semibold text-sm transition-colors"
          >
            Skip
          </button>
        </>
      )}

      {/* Break running: skip */}
      {(phase === 'break_short' || phase === 'break_long') && (
        <button
          onClick={handleSkipBreak}
          className="px-8 py-2.5 rounded-full bg-gray-700 hover:bg-gray-600 text-white font-semibold text-sm transition-colors"
        >
          Skip Break
        </button>
      )}

      {/* Focus running: pause */}
      {phase === 'running' && (
        <button
          onClick={() => store.pause()}
          className="px-8 py-2.5 rounded-full bg-yellow-600 hover:bg-yellow-500 text-white font-semibold text-sm transition-colors"
        >
          Pause
        </button>
      )}

      {/* Focus paused: resume */}
      {phase === 'paused' && (
        <button
          onClick={() => store.resume()}
          className="px-8 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-colors"
        >
          Resume
        </button>
      )}

      {/* Reset only during active focus */}
      {(phase === 'running' || phase === 'paused') && (
        <button
          onClick={handleReset}
          className="px-5 py-2.5 rounded-full bg-gray-700 hover:bg-gray-600 text-white font-semibold text-sm transition-colors"
        >
          Reset
        </button>
      )}
    </div>
  )
}
