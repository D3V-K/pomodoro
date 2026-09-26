import { useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useBoardStore } from '../../store/boardStore'
import { TaskDetailDialog } from '../task/TaskDetailDialog'
import { formatDuration } from '../../lib/format'
import type { BoardTask } from '../../api/bridge'

interface TaskCardProps {
  task: BoardTask
  categoryId: number
  timerEnabled: boolean
}

export function TaskCard({ task, categoryId, timerEnabled }: TaskCardProps): React.JSX.Element {
  const { toggleTaskComplete } = useBoardStore()
  const [open, setOpen] = useState(false)

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `task-${task.id}`,
    data: { type: 'task', id: task.id, categoryId }
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1
  }

  const completed = task.completed_at !== null

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className="flex items-start gap-1.5 bg-gray-800 hover:border-gray-600 border border-gray-700 rounded-lg pl-1 pr-3 py-2.5"
      >
        {/* Dedicated drag handle — keeps card-body clicks (open dialog) unambiguous from drags */}
        <span
          {...attributes}
          {...listeners}
          className="text-gray-600 hover:text-gray-400 cursor-grab active:cursor-grabbing px-1 pt-0.5 touch-none select-none"
        >
          ⠿
        </span>

        <button
          onClick={() => toggleTaskComplete(task.id, categoryId, !completed)}
          title={completed ? 'Reopen task' : 'Finish task'}
          className={`mt-1 flex-shrink-0 w-4 h-4 rounded-full border flex items-center justify-center text-[10px] leading-none transition-colors ${
            completed
              ? 'bg-green-600 border-green-600 text-white hover:bg-gray-700 hover:border-gray-600'
              : 'border-gray-600 text-transparent hover:border-green-500 hover:text-green-500'
          }`}
        >
          ✓
        </button>

        <button onClick={() => setOpen(true)} className="flex-1 min-w-0 text-left">
          <span
            className={`block text-sm text-gray-100 break-words ${completed ? 'line-through text-gray-500' : ''}`}
          >
            {task.title}
          </span>
          {task.total_seconds > 0 && (
            <span className="mt-1.5 flex items-center gap-1 text-xs text-gray-500">
              <span>⏱</span>
              <span>{formatDuration(task.total_seconds)}</span>
            </span>
          )}
        </button>
      </div>

      <TaskDetailDialog
        task={task}
        categoryId={categoryId}
        timerEnabled={timerEnabled}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  )
}
