import { useEffect } from 'react'
import { useAppStore } from '../store/appStore'
import { useTimerStore } from '../store/timerStore'
import { useTimer } from '../hooks/useTimer'
import { SessionPhaseLabel } from '../components/timer/SessionPhaseLabel'
import { TimerDisplay } from '../components/timer/TimerDisplay'
import { TimerControls } from '../components/timer/TimerControls'
import { TimerSettings } from '../components/timer/TimerSettings'
import { ProjectSelector } from '../components/projects/ProjectSelector'

export function TimerPage(): React.JSX.Element {
  useTimer()

  const { settings } = useAppStore()
  const { phase, secondsLeft, reset } = useTimerStore()

  // Initialise the display when settings load for the first time
  useEffect(() => {
    if (settings && phase === 'idle' && secondsLeft === 0) {
      reset(settings.focus_duration_sec)
    }
  }, [settings])

  return (
    <div className="flex flex-col items-center justify-center h-full gap-6">
      <SessionPhaseLabel />
      <TimerDisplay />
      <TimerControls />

      <div className="flex flex-col items-center gap-2 mt-2">
        <span className="text-xs text-gray-600 uppercase tracking-widest">Project</span>
        <ProjectSelector />
      </div>

      <TimerSettings />
    </div>
  )
}
