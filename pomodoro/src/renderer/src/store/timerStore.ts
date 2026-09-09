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
  completedPomodoros: number
  /** Absolute epoch ms when the timer reaches 0. Null when not actively counting. */
  endTime: number | null

  /** Sync secondsLeft from wall clock — immune to background throttling */
  tick: () => void
  start: (totalSeconds: number, sessionId: number) => void
  pause: () => void
  resume: () => void
  reset: (totalSeconds: number) => void
  completePhase: () => void
  /** Set break type + duration but do NOT start ticking — waits for user to press Start */
  prepareBreak: (type: 'short' | 'long', durationSec: number) => void
  /** User-triggered: transition from pending break → active break countdown */
  beginBreak: () => void
  setCurrentSessionId: (id: number | null) => void
}

export const useTimerStore = create<TimerState>((set, get) => ({
  phase: 'idle',
  secondsLeft: 0,
  totalSeconds: 0,
  currentSessionId: null,
  completedPomodoros: 0,
  endTime: null,

  tick: () => {
    const { endTime } = get()
    if (endTime === null) return
    set({ secondsLeft: Math.max(0, Math.round((endTime - Date.now()) / 1000)) })
  },

  start: (totalSeconds, sessionId) =>
    set({
      phase: 'running',
      secondsLeft: totalSeconds,
      totalSeconds,
      currentSessionId: sessionId,
      endTime: Date.now() + totalSeconds * 1000
    }),

  pause: () => set({ phase: 'paused', endTime: null }),

  resume: () => {
    const { secondsLeft } = get()
    set({ phase: 'running', endTime: Date.now() + secondsLeft * 1000 })
  },

  reset: (totalSeconds) =>
    set({ phase: 'idle', secondsLeft: totalSeconds, totalSeconds, currentSessionId: null, endTime: null }),

  completePhase: () => {
    const { completedPomodoros } = get()
    set({ phase: 'idle', currentSessionId: null, completedPomodoros: completedPomodoros + 1, endTime: null })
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
    })),

  setCurrentSessionId: (id) => set({ currentSessionId: id })
}))
