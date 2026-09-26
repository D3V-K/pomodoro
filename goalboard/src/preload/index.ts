import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  listProjects: () => ipcRenderer.invoke('projects:list'),
  createProject: (name: string, color: string, goalDescription: string | null) =>
    ipcRenderer.invoke('projects:create', { name, color, goalDescription }),
  updateProject: (id: number, name: string, color: string, goalDescription: string | null) =>
    ipcRenderer.invoke('projects:update', { id, name, color, goalDescription }),
  deleteProject: (id: number) => ipcRenderer.invoke('projects:delete', { id }),

  getBoard: (projectId: number) => ipcRenderer.invoke('board:get', { projectId }),

  createCategory: (projectId: number, name: string, timerEnabled: boolean) =>
    ipcRenderer.invoke('categories:create', { projectId, name, timerEnabled }),
  updateCategory: (id: number, name: string, timerEnabled: boolean) =>
    ipcRenderer.invoke('categories:update', { id, name, timerEnabled }),
  deleteCategory: (id: number) => ipcRenderer.invoke('categories:delete', { id }),
  reorderCategories: (projectId: number, orderedIds: number[]) =>
    ipcRenderer.invoke('categories:reorder', { projectId, orderedIds }),

  createTask: (categoryId: number, title: string) =>
    ipcRenderer.invoke('tasks:create', { categoryId, title }),
  updateTask: (id: number, title: string, notes: string | null) =>
    ipcRenderer.invoke('tasks:update', { id, title, notes }),
  deleteTask: (id: number) => ipcRenderer.invoke('tasks:delete', { id }),
  completeTask: (id: number) => ipcRenderer.invoke('tasks:complete', { id }),
  reopenTask: (id: number) => ipcRenderer.invoke('tasks:reopen', { id }),
  moveTask: (id: number, categoryId: number, orderedIds: number[]) =>
    ipcRenderer.invoke('tasks:move', { id, categoryId, orderedIds }),

  startSession: (taskId: number, durationSec: number) =>
    ipcRenderer.invoke('sessions:start', { taskId, durationSec }),
  completeSession: (id: number) => ipcRenderer.invoke('sessions:complete', { id }),
  abandonSession: (id: number) => ipcRenderer.invoke('sessions:abandon', { id }),
  listTaskSessions: (taskId: number) => ipcRenderer.invoke('sessions:listForTask', { taskId }),

  getWeeklyStats: () => ipcRenderer.invoke('stats:weekly'),

  getSettings: () => ipcRenderer.invoke('settings:get'),
  updateSettings: (partial: Record<string, unknown>) =>
    ipcRenderer.invoke('settings:update', partial),

  showNotification: (title: string, body: string) =>
    ipcRenderer.invoke('notification:show', { title, body })
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
