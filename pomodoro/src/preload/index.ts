import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  listProjects: () => ipcRenderer.invoke('projects:list'),
  createProject: (name: string, color: string) =>
    ipcRenderer.invoke('projects:create', { name, color }),
  updateProject: (id: number, name: string, color: string) =>
    ipcRenderer.invoke('projects:update', { id, name, color }),
  deleteProject: (id: number) => ipcRenderer.invoke('projects:delete', { id }),

  startSession: (projectId: number | null, durationSec: number) =>
    ipcRenderer.invoke('sessions:start', { project_id: projectId, duration_sec: durationSec }),
  completeSession: (id: number) => ipcRenderer.invoke('sessions:complete', { id }),
  abandonSession: (id: number) => ipcRenderer.invoke('sessions:abandon', { id }),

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
