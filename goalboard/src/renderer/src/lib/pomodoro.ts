import { useTimerStore } from '../store/timerStore'
import { useAppStore } from '../store/appStore'
import { useBoardStore } from '../store/boardStore'
import * as bridge from '../api/bridge'

/**
 * Called when a break ends (naturally or skipped): starts the next focus session on the same task
 * so the pomodoro cycle is continuous. Falls back to idle if the task no longer exists.
 */
export async function continueCycle(): Promise<void> {
  const store = useTimerStore.getState()
  const focusSec = useAppStore.getState().settings?.focus_duration_sec ?? 1500
  const taskId = store.currentTaskId

  const taskExists =
    taskId !== null &&
    useBoardStore.getState().categories.some((c) => c.tasks.some((t) => t.id === taskId))

  if (!taskExists) {
    store.reset(focusSec)
    return
  }

  const { id } = await bridge.startSession(taskId, focusSec)
  useTimerStore.getState().start(focusSec, id, taskId)
}
