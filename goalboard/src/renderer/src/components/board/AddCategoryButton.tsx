import { useState } from 'react'
import { useBoardStore } from '../../store/boardStore'

interface AddCategoryButtonProps {
  projectId: number
}

export function AddCategoryButton({ projectId }: AddCategoryButtonProps): React.JSX.Element {
  const { addCategory } = useBoardStore()
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [timerEnabled, setTimerEnabled] = useState(true)

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    await addCategory(projectId, trimmed, timerEnabled)
    setName('')
    setTimerEnabled(true)
    setAdding(false)
  }

  if (!adding) {
    return (
      <button
        onClick={() => setAdding(true)}
        className="w-72 flex-shrink-0 h-fit text-left text-sm text-gray-500 hover:text-gray-300 hover:bg-gray-900/60 border border-dashed border-gray-800 rounded-xl px-3 py-2.5 transition-colors"
      >
        + Add category
      </button>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-72 flex-shrink-0 bg-gray-900 border border-gray-800 rounded-xl p-3 space-y-3 h-fit"
    >
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setAdding(false)
        }}
        placeholder="Category name..."
        className="w-full bg-gray-800 border border-gray-600 rounded-lg px-2.5 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500 placeholder:text-gray-600"
      />
      <label className="flex items-center gap-2 text-xs text-gray-400">
        <input
          type="checkbox"
          checked={timerEnabled}
          onChange={(e) => setTimerEnabled(e.target.checked)}
          className="w-3.5 h-3.5 accent-indigo-500"
        />
        Track pomodoro time in this category
      </label>
      <div className="flex gap-2">
        <button
          type="submit"
          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
        >
          Add
        </button>
        <button
          type="button"
          onClick={() => setAdding(false)}
          className="px-3 py-1.5 rounded-lg bg-gray-700 hover:bg-gray-600 text-white text-xs transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
