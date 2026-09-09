import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { useAppStore } from '../../store/appStore'
import { useTimerStore } from '../../store/timerStore'
import { ProjectForm } from './ProjectForm'

export function ProjectSelector(): React.JSX.Element {
  const { projects, activeProjectId, setActiveProject } = useAppStore()
  const phase = useTimerStore((s) => s.phase)
  const [creating, setCreating] = useState(false)

  const isDisabled = phase === 'running' || phase === 'break_short' || phase === 'break_long'
  const active = projects.find((p) => p.id === activeProjectId)

  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <select
          value={activeProjectId ?? ''}
          onChange={(e) => setActiveProject(e.target.value ? Number(e.target.value) : null)}
          disabled={isDisabled}
          className="appearance-none bg-gray-800 border border-gray-700 rounded-lg pl-7 pr-8 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <option value="">No project</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        {/* Color dot */}
        {active && (
          <span
            className="absolute left-2 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full pointer-events-none"
            style={{ backgroundColor: active.color }}
          />
        )}
        {/* Chevron */}
        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none text-xs">
          ▾
        </span>
      </div>

      <Dialog.Root open={creating} onOpenChange={setCreating}>
        <Dialog.Trigger asChild>
          <button
            disabled={isDisabled}
            className="w-7 h-7 flex items-center justify-center rounded-lg bg-gray-800 border border-gray-700 text-gray-400 hover:text-white hover:border-indigo-500 transition-colors text-sm disabled:opacity-40 disabled:cursor-not-allowed"
          >
            +
          </button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" />
          <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-80 bg-gray-900 border border-gray-700 rounded-2xl p-6 shadow-2xl">
            <Dialog.Title className="text-white font-semibold text-lg mb-5">
              New Project
            </Dialog.Title>
            <ProjectForm onDone={() => setCreating(false)} />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
