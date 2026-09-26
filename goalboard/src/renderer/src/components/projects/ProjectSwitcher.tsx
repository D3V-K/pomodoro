import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { useAppStore } from '../../store/appStore'
import { ProjectForm } from './ProjectForm'
import type { Project } from '../../api/bridge'

export function ProjectSwitcher(): React.JSX.Element {
  const { projects, activeProjectId, setActiveProject, removeProject } = useAppStore()
  const [dialog, setDialog] = useState<'create' | 'edit' | null>(null)

  const active = projects.find((p) => p.id === activeProjectId)

  const handleDelete = (project: Project): void => {
    if (window.confirm(`Delete "${project.name}" and everything in it? This cannot be undone.`)) {
      removeProject(project.id)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <select
          value={activeProjectId ?? ''}
          onChange={(e) => setActiveProject(e.target.value ? Number(e.target.value) : null)}
          className="appearance-none bg-gray-800 border border-gray-700 rounded-lg pl-7 pr-8 py-1.5 text-sm text-white font-medium focus:outline-none focus:border-indigo-500 cursor-pointer max-w-[220px]"
        >
          <option value="">No project</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        {active && (
          <span
            className="absolute left-2 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full pointer-events-none"
            style={{ backgroundColor: active.color }}
          />
        )}
        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none text-xs">
          ▾
        </span>
      </div>

      {active && (
        <>
          <button
            onClick={() => setDialog('edit')}
            title="Edit project"
            className="w-7 h-7 flex items-center justify-center rounded-lg bg-gray-800 border border-gray-700 text-gray-400 hover:text-white hover:border-indigo-500 transition-colors text-xs"
          >
            ✎
          </button>
          <button
            onClick={() => handleDelete(active)}
            title="Delete project"
            className="w-7 h-7 flex items-center justify-center rounded-lg bg-gray-800 border border-gray-700 text-gray-400 hover:text-red-400 hover:border-red-500 transition-colors text-xs"
          >
            🗑
          </button>
        </>
      )}

      <Dialog.Root open={dialog !== null} onOpenChange={(open) => !open && setDialog(null)}>
        <Dialog.Trigger asChild>
          <button
            onClick={() => setDialog('create')}
            className="w-7 h-7 flex items-center justify-center rounded-lg bg-gray-800 border border-gray-700 text-gray-400 hover:text-white hover:border-indigo-500 transition-colors text-sm"
          >
            +
          </button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" />
          <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-96 bg-gray-900 border border-gray-700 rounded-2xl p-6 shadow-2xl">
            <Dialog.Title className="text-white font-semibold text-lg mb-5">
              {dialog === 'edit' ? 'Edit Project' : 'New Project'}
            </Dialog.Title>
            <ProjectForm
              editing={dialog === 'edit' ? active : undefined}
              onDone={() => setDialog(null)}
            />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
