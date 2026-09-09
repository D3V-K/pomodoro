import { ipcMain, Notification } from 'electron'
import { listProjects, createProject, updateProject, deleteProject } from '../db/queries/projects'
import { startSession, completeSession, abandonSession } from '../db/queries/sessions'
import { getWeeklyStats } from '../db/queries/stats'
import { getSettings, updateSettings } from '../db/queries/settings'
import type { Settings } from './types'

export function registerHandlers(): void {
  ipcMain.handle('projects:list', () => listProjects())

  ipcMain.handle('projects:create', (_, { name, color }: { name: string; color: string }) =>
    createProject(name, color)
  )

  ipcMain.handle(
    'projects:update',
    (_, { id, name, color }: { id: number; name: string; color: string }) =>
      updateProject(id, name, color)
  )

  ipcMain.handle('projects:delete', (_, { id }: { id: number }) => deleteProject(id))

  ipcMain.handle(
    'sessions:start',
    (_, { project_id, duration_sec }: { project_id: number | null; duration_sec: number }) =>
      startSession(project_id, duration_sec)
  )

  ipcMain.handle('sessions:complete', (_, { id }: { id: number }) => completeSession(id))

  ipcMain.handle('sessions:abandon', (_, { id }: { id: number }) => abandonSession(id))

  ipcMain.handle('stats:weekly', () => getWeeklyStats())

  ipcMain.handle('settings:get', () => getSettings())

  ipcMain.handle('settings:update', (_, partial: Partial<Omit<Settings, 'id'>>) =>
    updateSettings(partial)
  )

  ipcMain.handle(
    'notification:show',
    (_, { title, body }: { title: string; body: string }) => {
      new Notification({ title, body }).show()
    }
  )
}
