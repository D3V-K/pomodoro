import { useState } from 'react'
import { ColorPicker } from './ColorPicker'
import { useAppStore } from '../../store/appStore'
import type { Project } from '../../api/bridge'

interface ProjectFormProps {
  editing?: Project
  onDone: () => void
}

export function ProjectForm({ editing, onDone }: ProjectFormProps): React.JSX.Element {
  const { addProject, updateProject } = useAppStore()
  const [name, setName] = useState(editing?.name ?? '')
  const [color, setColor] = useState(editing?.color ?? '#6366f1')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Name is required')
      return
    }
    if (editing) {
      await updateProject(editing.id, trimmed, color)
    } else {
      await addProject(trimmed, color)
    }
    onDone()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm text-gray-400 mb-1">Project name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => { setName(e.target.value); setError('') }}
          placeholder="e.g. Work, Study..."
          className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 placeholder:text-gray-600"
        />
        {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
      </div>

      <div>
        <label className="block text-sm text-gray-400 mb-2">Color</label>
        <ColorPicker value={color} onChange={setColor} />
      </div>

      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={onDone}
          className="flex-1 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-white text-sm transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex-1 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors"
        >
          {editing ? 'Save' : 'Create'}
        </button>
      </div>
    </form>
  )
}
