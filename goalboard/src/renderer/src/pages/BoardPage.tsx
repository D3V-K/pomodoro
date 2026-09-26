import { useEffect, useMemo, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners
} from '@dnd-kit/core'
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove, horizontalListSortingStrategy } from '@dnd-kit/sortable'
import { useAppStore } from '../store/appStore'
import { useBoardStore } from '../store/boardStore'
import { Column } from '../components/board/Column'
import { AddCategoryButton } from '../components/board/AddCategoryButton'
import type { BoardTask } from '../api/bridge'

type ActiveDrag =
  { type: 'category'; id: number } | { type: 'task'; task: BoardTask; categoryId: number } | null

type ActiveData =
  { type: 'category'; id: number } | { type: 'task'; id: number; categoryId: number } | undefined

type OverData =
  | { type: 'category'; id: number }
  | { type: 'task'; id: number; categoryId: number }
  | { type: 'column'; categoryId: number }
  | undefined

export function BoardPage(): React.JSX.Element {
  const { activeProjectId, projects } = useAppStore()
  const { categories, loading, loadBoard, clearBoard, reorderCategories, moveTask } =
    useBoardStore()
  const [activeDrag, setActiveDrag] = useState<ActiveDrag>(null)

  useEffect(() => {
    if (activeProjectId === null) {
      clearBoard()
      return
    }
    loadBoard(activeProjectId)
  }, [activeProjectId])

  // A board can also be edited from outside this window — the goalboard-mcp server writes to the
  // same SQLite file for AI-agent-authored plans. Poll for those external changes; skip a tick
  // while a drag is in progress so an in-flight gesture doesn't get its data yanked out from
  // under it.
  useEffect(() => {
    if (activeProjectId === null) return
    const id = setInterval(() => {
      if (activeDrag === null) loadBoard(activeProjectId)
    }, 10000)
    return () => clearInterval(id)
  }, [activeProjectId, activeDrag])

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))

  const categoryIds = useMemo(() => categories.map((c) => `category-${c.id}`), [categories])

  if (activeProjectId === null) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500 text-sm">
        {projects.length === 0
          ? 'Create a project to get started.'
          : 'Select a project to see its board.'}
      </div>
    )
  }

  const handleDragStart = (event: DragStartEvent): void => {
    const data = event.active.data.current as ActiveData
    if (!data) return
    if (data.type === 'category') {
      setActiveDrag({ type: 'category', id: data.id })
      return
    }
    const category = categories.find((c) => c.id === data.categoryId)
    const task = category?.tasks.find((t) => t.id === data.id)
    if (task) setActiveDrag({ type: 'task', task, categoryId: data.categoryId })
  }

  const handleDragEnd = (event: DragEndEvent): void => {
    setActiveDrag(null)
    const { active, over } = event
    if (!over) return

    const activeData = active.data.current as ActiveData
    if (!activeData) return

    if (activeData.type === 'category') {
      const overData = over.data.current as OverData
      const targetId = overData?.type === 'category' ? overData.id : undefined
      if (targetId === undefined || targetId === activeData.id) return

      const ids = categories.map((c) => c.id)
      const oldIndex = ids.indexOf(activeData.id)
      const newIndex = ids.indexOf(targetId)
      if (oldIndex === -1 || newIndex === -1) return

      reorderCategories(activeProjectId, arrayMove(ids, oldIndex, newIndex))
      return
    }

    // Dragging a task — figure out the destination column and insertion index.
    const taskId = activeData.id
    const fromCategoryId = activeData.categoryId
    const overData = over.data.current as OverData
    const toCategoryId =
      overData?.type === 'task' || overData?.type === 'column' ? overData.categoryId : undefined
    if (toCategoryId === undefined) return

    const destCategory = categories.find((c) => c.id === toCategoryId)
    if (!destCategory) return

    const existingIds = destCategory.tasks.map((t) => t.id).filter((id) => id !== taskId)
    let insertIndex = existingIds.length
    if (overData?.type === 'task') {
      const overIndex = existingIds.indexOf(overData.id)
      if (overIndex !== -1) insertIndex = overIndex
    }
    const orderedIds = [
      ...existingIds.slice(0, insertIndex),
      taskId,
      ...existingIds.slice(insertIndex)
    ]

    const unchanged =
      fromCategoryId === toCategoryId &&
      orderedIds.length === destCategory.tasks.length &&
      orderedIds.every((id, i) => id === destCategory.tasks[i].id)
    if (unchanged) return

    moveTask(taskId, fromCategoryId, toCategoryId, orderedIds)
  }

  const refreshButton = (
    <button
      onClick={() => loadBoard(activeProjectId)}
      title="Reload the board — picks up changes made elsewhere, e.g. by an AI agent via goalboard-mcp"
      className="text-xs text-gray-500 hover:text-gray-300 transition-colors flex-shrink-0"
    >
      ⟳ Refresh
    </button>
  )

  if (!loading && categories.length === 0) {
    return (
      <div className="h-full px-6 py-4">
        <div className="flex items-center gap-4">
          <p className="text-gray-600 text-sm">No categories yet.</p>
          <AddCategoryButton projectId={activeProjectId} />
          {refreshButton}
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-x-auto overflow-y-hidden px-6 py-4">
      <div className="mb-3">{refreshButton}</div>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveDrag(null)}
      >
        <SortableContext items={categoryIds} strategy={horizontalListSortingStrategy}>
          <div className="flex gap-3 h-full items-start">
            {categories.map((category) => (
              <Column key={category.id} category={category} />
            ))}
            <AddCategoryButton projectId={activeProjectId} />
          </div>
        </SortableContext>

        {/* Plain presentational previews — must NOT call useSortable, or the dragged item's id
            would be registered twice (once for the real card, once for this overlay clone). */}
        <DragOverlay>
          {activeDrag?.type === 'task' && (
            <div className="flex items-center gap-2 bg-gray-800 border border-indigo-500 rounded-lg px-3 py-2.5 shadow-2xl w-72">
              <span className="text-gray-600">⠿</span>
              <span className="text-sm text-gray-100">{activeDrag.task.title}</span>
            </div>
          )}
          {activeDrag?.type === 'category' && (
            <div className="w-72 bg-gray-900 border border-indigo-500 rounded-xl px-3 py-2.5 shadow-2xl text-sm font-semibold text-white">
              {categories.find((c) => c.id === activeDrag.id)?.name}
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
