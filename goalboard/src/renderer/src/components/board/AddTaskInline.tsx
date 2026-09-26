import { useState } from 'react'
import { useBoardStore } from '../../store/boardStore'

interface AddTaskInlineProps {
  categoryId: number
}

export function AddTaskInline({ categoryId }: AddTaskInlineProps): React.JSX.Element {
  const { addTask } = useBoardStore()
  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')

  const submit = async (): Promise<void> => {
    const trimmed = title.trim()
    if (!trimmed) return
    setTitle('')
    await addTask(categoryId, trimmed)
  }

  if (!adding) {
    return (
      <button
        onClick={() => setAdding(true)}
        className="w-full text-left text-sm text-gray-500 hover:text-gray-300 hover:bg-gray-800/60 rounded-lg px-2 py-1.5 transition-colors"
      >
        + Add a task
      </button>
    )
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      className="space-y-2"
    >
      <textarea
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            submit()
          }
          if (e.key === 'Escape') {
            setAdding(false)
            setTitle('')
          }
        }}
        placeholder="Task title..."
        rows={2}
        className="w-full bg-gray-800 border border-gray-600 rounded-lg px-2.5 py-2 text-sm text-white resize-none focus:outline-none focus:border-indigo-500 placeholder:text-gray-600"
      />
      <div className="flex gap-2">
        <button
          type="submit"
          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
        >
          Add
        </button>
        <button
          type="button"
          onClick={() => {
            setAdding(false)
            setTitle('')
          }}
          className="px-3 py-1.5 rounded-lg bg-gray-700 hover:bg-gray-600 text-white text-xs transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
