import { create } from 'zustand'

export type TimerPhase =
  | 'idle'
  | 'running'
  | 'paused'
  | 'pending_break_short'
  | 'pending_break_long'
  | 'break_short'
  | 'break_long'

interface TimerState {
  phase: TimerPhase
  secondsLeft: number
  totalSeconds: number
  currentSessionId: number | null
  /**
   * The task the current pomodoro cycle belongs to. Kept through breaks so the next focus session
   * continues on the same task. Null only while idle.
   */
  currentTaskId: number | null
  completedPomodoros: number
  /** Absolute epoch ms when the timer reaches 0. Null when not actively counting. */
  endTime: number | null

  /** Sync secondsLeft from wall clock — immune to background throttling */
  tick: () => void
  start: (totalSeconds: number, sessionId: number, taskId: number) => void
  pause: () => void
  resume: () => void
  reset: (totalSeconds: number) => void
  completePhase: () => void
  /** Set break type + duration but do NOT start ticking — waits for user to press Start */
  prepareBreak: (type: 'short' | 'long', durationSec: number) => void
  /** User-triggered: transition from pending break → active break countdown */
  beginBreak: () => void
}

export const useTimerStore = create<TimerState>((set, get) => ({
  phase: 'idle',
  secondsLeft: 0,
  totalSeconds: 0,
  currentSessionId: null,
  currentTaskId: null,
  completedPomodoros: 0,
  endTime: null,

  tick: () => {
    const { endTime } = get()
    if (endTime === null) return
    set({ secondsLeft: Math.max(0, Math.round((endTime - Date.now()) / 1000)) })
  },

  start: (totalSeconds, sessionId, taskId) =>
    set({
      phase: 'running',
      secondsLeft: totalSeconds,
      totalSeconds,
      currentSessionId: sessionId,
      currentTaskId: taskId,
      endTime: Date.now() + totalSeconds * 1000
    }),

  pause: () => set({ phase: 'paused', endTime: null }),

  resume: () => {
    const { secondsLeft } = get()
    set({ phase: 'running', endTime: Date.now() + secondsLeft * 1000 })
  },

  reset: (totalSeconds) =>
    set({
      phase: 'idle',
      secondsLeft: totalSeconds,
      totalSeconds,
      currentSessionId: null,
      currentTaskId: null,
      endTime: null
    }),

  completePhase: () => {
    const { completedPomodoros } = get()
    set({
      phase: 'idle',
      currentSessionId: null,
      completedPomodoros: completedPomodoros + 1,
      endTime: null
    })
  },

  prepareBreak: (type, durationSec) =>
    set({
      phase: type === 'short' ? 'pending_break_short' : 'pending_break_long',
      secondsLeft: durationSec,
      totalSeconds: durationSec,
      currentSessionId: null,
      endTime: null
    }),

  beginBreak: () =>
    set((state) => ({
      phase: state.phase === 'pending_break_short' ? 'break_short' : 'break_long',
      endTime: Date.now() + state.secondsLeft * 1000
    }))
}))
