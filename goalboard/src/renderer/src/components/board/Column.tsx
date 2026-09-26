import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { TaskCard } from './TaskCard'
import { AddTaskInline } from './AddTaskInline'
import { ColumnMenu } from './ColumnMenu'
import type { BoardCategory } from '../../api/bridge'

interface ColumnProps {
  category: BoardCategory
}

export function Column({ category }: ColumnProps): React.JSX.Element {
  const {
    attributes,
    listeners,
    setNodeRef: setColumnNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: `category-${category.id}`,
    data: { type: 'category', id: category.id }
  })

  const { setNodeRef: setDroppableRef } = useDroppable({
    id: `columnbody-${category.id}`,
    data: { type: 'column', categoryId: category.id }
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  }

  const taskIds = category.tasks.map((t) => `task-${t.id}`)

  return (
    <div
      ref={setColumnNodeRef}
      style={style}
      className="flex flex-col w-72 flex-shrink-0 bg-gray-900 border border-gray-800 rounded-xl max-h-full"
    >
      <div
        {...attributes}
        {...listeners}
        className="flex items-center justify-between px-3 py-2.5 cursor-grab active:cursor-grabbing touch-none"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm font-semibold text-white truncate">{category.name}</span>
          {category.timer_enabled === 1 && (
            <span title="Pomodoro timer enabled" className="text-xs flex-shrink-0">
              ⏱
            </span>
          )}
          <span className="text-xs text-gray-600 flex-shrink-0">{category.tasks.length}</span>
        </div>
        <ColumnMenu category={category} />
      </div>

      <div
        ref={setDroppableRef}
        className="flex-1 overflow-y-auto px-2 pb-2 space-y-2 min-h-[40px]"
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {category.tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              categoryId={category.id}
              timerEnabled={category.timer_enabled === 1}
            />
          ))}
        </SortableContext>
      </div>

      <div className="px-2 pb-2.5">
        <AddTaskInline categoryId={category.id} />
      </div>
    </div>
  )
}
