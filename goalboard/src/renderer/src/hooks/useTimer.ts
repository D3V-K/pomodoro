import { useEffect, useRef } from 'react'
import { useTimerStore } from '../store/timerStore'
import { useAppStore } from '../store/appStore'
import { useBoardStore } from '../store/boardStore'
import * as bridge from '../api/bridge'
import { continueCycle } from '../lib/pomodoro'

/**
 * Drives the global pomodoro countdown. Mounted once at the app root (not inside a task dialog)
 * so a focus session or break keeps ticking — and still fires its completion notification — even
 * while the user has closed the task's dialog and is working elsewhere on the board.
 */
export function useTimer(): void {
  const store = useTimerStore()
  const appStore = useAppStore()
  const completingRef = useRef(false)

  // Drive the tick interval — pending_break phases are NOT included (they wait for user input)
  useEffect(() => {
    const isActive =
      store.phase === 'running' || store.phase === 'break_short' || store.phase === 'break_long'
    if (!isActive) return

    const id = setInterval(() => store.tick(), 1000)
    return () => clearInterval(id)
  }, [store.phase])

  // Resync wall-clock time immediately when window comes back to foreground
  useEffect(() => {
    const handleVisibility = (): void => {
      if (document.visibilityState === 'visible') store.tick()
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [])

  // Handle phase completion when secondsLeft reaches 0
  useEffect(() => {
    const isActive =
      store.phase === 'running' || store.phase === 'break_short' || store.phase === 'break_long'

    if (!isActive || store.secondsLeft !== 0 || store.totalSeconds === 0 || completingRef.current)
      return

    completingRef.current = true

    const handleComplete = async (): Promise<void> => {
      const { phase, currentSessionId, currentTaskId, completedPomodoros } = store
      const { settings } = appStore

      if (phase === 'running') {
        if (currentSessionId !== null) {
          await bridge.completeSession(currentSessionId)
        }
        if (currentTaskId !== null) {
          const category = useBoardStore
            .getState()
            .categories.find((c) => c.tasks.some((t) => t.id === currentTaskId))
          if (category) {
            const sessions = await bridge.listTaskSessions(currentTaskId)
            const totalSeconds = sessions
              .filter((s) => s.completed)
              .reduce((sum, s) => sum + s.duration_sec, 0)
            useBoardStore.getState().refreshTaskTime(currentTaskId, category.id, totalSeconds)
          }
        }

        const newCount = completedPomodoros + 1
        const sessionsPerRound = settings?.sessions_per_round ?? 4
        const isLong = newCount % sessionsPerRound === 0

        store.completePhase()
        store.prepareBreak(
          isLong ? 'long' : 'short',
          isLong ? (settings?.long_break_sec ?? 900) : (settings?.short_break_sec ?? 300)
        )

        bridge.showNotification(
          isLong ? 'Long break time!' : 'Short break time!',
          isLong
            ? 'Great work — you completed a full round. Time for a long break.'
            : 'Nice session! Press Start Break when you are ready.'
        )
      } else {
        // Break finished — roll straight into the next focus session on the same task
        await continueCycle()

        bridge.showNotification(
          'Time to focus!',
          'Break is over. Your next focus session has started.'
        )
      }

      completingRef.current = false
    }

    handleComplete()
  }, [store.secondsLeft])
}
