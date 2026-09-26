import { create } from 'zustand'
import * as bridge from '../api/bridge'
import type { BoardCategory } from '../api/bridge'

interface BoardState {
  categories: BoardCategory[]
  loading: boolean

  loadBoard: (projectId: number) => Promise<void>
  clearBoard: () => void

  addCategory: (projectId: number, name: string, timerEnabled: boolean) => Promise<void>
  renameCategory: (id: number, name: string, timerEnabled: boolean) => Promise<void>
  removeCategory: (id: number) => Promise<void>
  reorderCategories: (projectId: number, orderedIds: number[]) => Promise<void>

  addTask: (categoryId: number, title: string) => Promise<void>
  updateTask: (id: number, title: string, notes: string | null) => Promise<void>
  removeTask: (id: number, categoryId: number) => Promise<void>
  toggleTaskComplete: (id: number, categoryId: number, completed: boolean) => Promise<void>
  moveTask: (
    taskId: number,
    fromCategoryId: number,
    toCategoryId: number,
    orderedIds: number[]
  ) => Promise<void>
  refreshTaskTime: (taskId: number, categoryId: number, totalSeconds: number) => void
}

export const useBoardStore = create<BoardState>((set, get) => ({
  categories: [],
  loading: false,

  loadBoard: async (projectId) => {
    set({ loading: true })
    const categories = await bridge.getBoard(projectId)
    set({ categories, loading: false })
  },

  clearBoard: () => set({ categories: [], loading: false }),

  addCategory: async (projectId, name, timerEnabled) => {
    const category = await bridge.createCategory(projectId, name, timerEnabled)
    set((state) => ({ categories: [...state.categories, { ...category, tasks: [] }] }))
  },

  renameCategory: async (id, name, timerEnabled) => {
    const updated = await bridge.updateCategory(id, name, timerEnabled)
    set((state) => ({
      categories: state.categories.map((c) => (c.id === id ? { ...c, ...updated } : c))
    }))
  },

  removeCategory: async (id) => {
    await bridge.deleteCategory(id)
    set((state) => ({ categories: state.categories.filter((c) => c.id !== id) }))
  },

  reorderCategories: async (projectId, orderedIds) => {
    const byId = new Map(get().categories.map((c) => [c.id, c]))
    set({ categories: orderedIds.map((id) => byId.get(id)).filter((c) => c !== undefined) })
    await bridge.reorderCategories(projectId, orderedIds)
  },

  addTask: async (categoryId, title) => {
    const task = await bridge.createTask(categoryId, title)
    set((state) => ({
      categories: state.categories.map((c) =>
        c.id === categoryId ? { ...c, tasks: [...c.tasks, { ...task, total_seconds: 0 }] } : c
      )
    }))
  },

  updateTask: async (id, title, notes) => {
    const updated = await bridge.updateTask(id, title, notes)
    set((state) => ({
      categories: state.categories.map((c) => ({
        ...c,
        tasks: c.tasks.map((t) => (t.id === id ? { ...t, ...updated } : t))
      }))
    }))
  },

  removeTask: async (id, categoryId) => {
    await bridge.deleteTask(id)
    set((state) => ({
      categories: state.categories.map((c) =>
        c.id === categoryId ? { ...c, tasks: c.tasks.filter((t) => t.id !== id) } : c
      )
    }))
  },

  toggleTaskComplete: async (id, categoryId, completed) => {
    const updated = completed ? await bridge.completeTask(id) : await bridge.reopenTask(id)
    set((state) => ({
      categories: state.categories.map((c) =>
        c.id === categoryId
          ? { ...c, tasks: c.tasks.map((t) => (t.id === id ? { ...t, ...updated } : t)) }
          : c
      )
    }))
  },

  moveTask: async (taskId, fromCategoryId, toCategoryId, orderedIds) => {
    set((state) => {
      const allTasks = new Map(state.categories.flatMap((c) => c.tasks.map((t) => [t.id, t])))
      const movedTask = allTasks.get(taskId)
      if (!movedTask) return state

      return {
        categories: state.categories.map((c) => {
          if (c.id === toCategoryId) {
            return {
              ...c,
              tasks: orderedIds.map((id) => allTasks.get(id) ?? movedTask)
            }
          }
          if (c.id === fromCategoryId) {
            return { ...c, tasks: c.tasks.filter((t) => t.id !== taskId) }
          }
          return c
        })
      }
    })
    await bridge.moveTask(taskId, toCategoryId, orderedIds)
  },

  refreshTaskTime: (taskId, categoryId, totalSeconds) => {
    set((state) => ({
      categories: state.categories.map((c) =>
        c.id === categoryId
          ? {
              ...c,
              tasks: c.tasks.map((t) =>
                t.id === taskId ? { ...t, total_seconds: totalSeconds } : t
              )
            }
          : c
      )
    }))
  }
}))
