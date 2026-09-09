import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { useAppStore } from '../../store/appStore'
import { useTimerStore } from '../../store/timerStore'

export function TimerSettings(): React.JSX.Element {
  const { settings, updateSettings } = useAppStore()
  const { phase, reset } = useTimerStore()
  const [open, setOpen] = useState(false)

  const [focus, setFocus] = useState('')
  const [shortBreak, setShortBreak] = useState('')
  const [longBreak, setLongBreak] = useState('')
  const [rounds, setRounds] = useState('')

  const handleOpen = (): void => {
    if (settings) {
      setFocus(String(Math.round(settings.focus_duration_sec / 60)))
      setShortBreak(String(Math.round(settings.short_break_sec / 60)))
      setLongBreak(String(Math.round(settings.long_break_sec / 60)))
      setRounds(String(settings.sessions_per_round))
    }
    setOpen(true)
  }

  const handleSave = async (): Promise<void> => {
    const focusSec = Math.max(1, parseInt(focus) || 25) * 60
    const shortSec = Math.max(1, parseInt(shortBreak) || 5) * 60
    const longSec = Math.max(1, parseInt(longBreak) || 15) * 60
    const sessionsPerRound = Math.max(1, parseInt(rounds) || 4)

    await updateSettings({
      focus_duration_sec: focusSec,
      short_break_sec: shortSec,
      long_break_sec: longSec,
      sessions_per_round: sessionsPerRound
    })

    if (phase === 'idle') {
      reset(focusSec)
    }
    setOpen(false)
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          onClick={handleOpen}
          className="text-gray-500 hover:text-gray-300 transition-colors text-xs uppercase tracking-widest"
        >
          Settings
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-80 bg-gray-900 border border-gray-700 rounded-2xl p-6 shadow-2xl">
          <Dialog.Title className="text-white font-semibold text-lg mb-5">
            Timer Settings
          </Dialog.Title>

          <div className="space-y-4">
            <Field label="Focus (minutes)" value={focus} onChange={setFocus} />
            <Field label="Short break (minutes)" value={shortBreak} onChange={setShortBreak} />
            <Field label="Long break (minutes)" value={longBreak} onChange={setLongBreak} />
            <Field label="Sessions per round" value={rounds} onChange={setRounds} />
          </div>

          <div className="flex gap-3 mt-6">
            <Dialog.Close asChild>
              <button className="flex-1 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-white text-sm transition-colors">
                Cancel
              </button>
            </Dialog.Close>
            <button
              onClick={handleSave}
              className="flex-1 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors"
            >
              Save
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Field({
  label,
  value,
  onChange
}: {
  label: string
  value: string
  onChange: (v: string) => void
}): React.JSX.Element {
  return (
    <div className="flex items-center justify-between">
      <label className="text-gray-400 text-sm">{label}</label>
      <input
        type="number"
        min={1}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-16 bg-gray-800 border border-gray-600 rounded-lg px-2 py-1 text-white text-sm text-center focus:outline-none focus:border-indigo-500"
      />
    </div>
  )
}
