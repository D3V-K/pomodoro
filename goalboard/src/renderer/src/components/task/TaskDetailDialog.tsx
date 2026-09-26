import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { useBoardStore } from '../../store/boardStore'
import { formatDuration } from '../../lib/format'
import { TaskTimer } from './TaskTimer'
import { SessionHistoryList } from './SessionHistoryList'
import type { BoardTask } from '../../api/bridge'

interface TaskDetailDialogProps {
  task: BoardTask
  categoryId: number
  timerEnabled: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function TaskDetailDialog({
  task,
  categoryId,
  timerEnabled,
  open,
  onOpenChange
}: TaskDetailDialogProps): React.JSX.Element {
  const { updateTask, removeTask, toggleTaskComplete } = useBoardStore()
  // One dialog instance per task (mounted for the lifetime of its TaskCard), so the initial
  // value is the only time this needs to read from the prop — no sync-from-props effect needed.
  const [title, setTitle] = useState(task.title)
  const [notes, setNotes] = useState(task.notes ?? '')

  const commitChanges = (): void => {
    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setTitle(task.title)
      return
    }
    const trimmedNotes = notes.trim() || null
    if (trimmedTitle !== task.title || trimmedNotes !== task.notes) {
      updateTask(task.id, trimmedTitle, trimmedNotes)
    }
  }

  const handleDelete = (): void => {
    if (window.confirm(`Delete "${task.title}"? This cannot be undone.`)) {
      removeTask(task.id, categoryId)
      onOpenChange(false)
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[440px] max-h-[85vh] overflow-y-auto bg-gray-900 border border-gray-700 rounded-2xl p-6 shadow-2xl">
          <Dialog.Title className="sr-only">{task.title || 'Task details'}</Dialog.Title>

          <textarea
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={commitChanges}
            rows={1}
            className={`w-full mb-4 bg-transparent text-white font-semibold text-lg resize-none focus:outline-none border-b border-transparent focus:border-gray-700 pb-1 ${
              task.completed_at !== null ? 'line-through text-gray-500' : ''
            }`}
          />

          <div className="mb-5">
            <label className="block text-xs text-gray-500 uppercase tracking-wide mb-1">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={commitChanges}
              placeholder="Add details..."
              rows={3}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 resize-none focus:outline-none focus:border-indigo-500 placeholder:text-gray-600"
            />
          </div>

          {timerEnabled && (
            <div className="mb-5 border-t border-gray-800 pt-4">
              <TaskTimer task={task} timerEnabled={timerEnabled} />
            </div>
          )}

          {/* History stays visible after a task moves to a timer-less column (e.g. Done) */}
          {(timerEnabled || task.total_seconds > 0) && (
            <div className="mb-5">
              <label className="block text-xs text-gray-500 uppercase tracking-wide mb-2">
                Session history
                {!timerEnabled && ` — ${formatDuration(task.total_seconds)} logged`}
              </label>
              <SessionHistoryList taskId={task.id} />
            </div>
          )}

          <div className="flex justify-between items-center pt-2 border-t border-gray-800">
            <div className="flex items-center gap-4">
              <button
                onClick={() => toggleTaskComplete(task.id, categoryId, task.completed_at === null)}
                className="text-xs text-gray-500 hover:text-green-400 transition-colors"
              >
                {task.completed_at !== null ? 'Reopen task' : 'Finish task'}
              </button>
              <button
                onClick={handleDelete}
                className="text-xs text-gray-500 hover:text-red-400 transition-colors"
              >
                Delete task
              </button>
            </div>
            <Dialog.Close asChild>
              <button className="px-4 py-1.5 rounded-lg bg-gray-700 hover:bg-gray-600 text-white text-sm transition-colors">
                Close
              </button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
