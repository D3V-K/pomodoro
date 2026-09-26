import { ipcMain, Notification } from 'electron'
import {
  listProjects,
  createProject,
  updateProject,
  deleteProject
} from '../../../core/db/queries/projects'
import {
  createCategory,
  updateCategory,
  deleteCategory,
  reorderCategories
} from '../../../core/db/queries/categories'
import {
  createTask,
  updateTask,
  deleteTask,
  setTaskCompleted,
  moveTask
} from '../../../core/db/queries/tasks'
import { getBoard } from '../../../core/db/queries/board'
import {
  startSession,
  completeSession,
  abandonSession,
  listTaskSessions
} from '../../../core/db/queries/sessions'
import { getWeeklyStats } from '../../../core/db/queries/stats'
import { getSettings, updateSettings } from '../../../core/db/queries/settings'
import type { Settings } from './types'

export function registerHandlers(): void {
  ipcMain.handle('projects:list', () => listProjects())

  ipcMain.handle(
    'projects:create',
    (
      _,
      {
        name,
        color,
        goalDescription
      }: { name: string; color: string; goalDescription: string | null }
    ) => createProject(name, color, goalDescription)
  )

  ipcMain.handle(
    'projects:update',
    (
      _,
      {
        id,
        name,
        color,
        goalDescription
      }: { id: number; name: string; color: string; goalDescription: string | null }
    ) => updateProject(id, name, color, goalDescription)
  )

  ipcMain.handle('projects:delete', (_, { id }: { id: number }) => deleteProject(id))

  ipcMain.handle('board:get', (_, { projectId }: { projectId: number }) => getBoard(projectId))

  ipcMain.handle(
    'categories:create',
    (
      _,
      { projectId, name, timerEnabled }: { projectId: number; name: string; timerEnabled: boolean }
    ) => createCategory(projectId, name, timerEnabled)
  )

  ipcMain.handle(
    'categories:update',
    (_, { id, name, timerEnabled }: { id: number; name: string; timerEnabled: boolean }) =>
      updateCategory(id, name, timerEnabled)
  )

  ipcMain.handle('categories:delete', (_, { id }: { id: number }) => deleteCategory(id))

  ipcMain.handle(
    'categories:reorder',
    (_, { projectId, orderedIds }: { projectId: number; orderedIds: number[] }) =>
      reorderCategories(projectId, orderedIds)
  )

  ipcMain.handle(
    'tasks:create',
    (_, { categoryId, title }: { categoryId: number; title: string }) =>
      createTask(categoryId, title)
  )

  ipcMain.handle(
    'tasks:update',
    (_, { id, title, notes }: { id: number; title: string; notes: string | null }) =>
      updateTask(id, title, notes)
  )

  ipcMain.handle('tasks:delete', (_, { id }: { id: number }) => deleteTask(id))

  ipcMain.handle('tasks:complete', (_, { id }: { id: number }) => setTaskCompleted(id, true))

  ipcMain.handle('tasks:reopen', (_, { id }: { id: number }) => setTaskCompleted(id, false))

  ipcMain.handle(
    'tasks:move',
    (_, { id, categoryId, orderedIds }: { id: number; categoryId: number; orderedIds: number[] }) =>
      moveTask(id, categoryId, orderedIds)
  )

  ipcMain.handle(
    'sessions:start',
    (_, { taskId, durationSec }: { taskId: number; durationSec: number }) =>
      startSession(taskId, durationSec)
  )

  ipcMain.handle('sessions:complete', (_, { id }: { id: number }) => completeSession(id))

  ipcMain.handle('sessions:abandon', (_, { id }: { id: number }) => abandonSession(id))

  ipcMain.handle('sessions:listForTask', (_, { taskId }: { taskId: number }) =>
    listTaskSessions(taskId)
  )

  ipcMain.handle('stats:weekly', () => getWeeklyStats())

  ipcMain.handle('settings:get', () => getSettings())

  ipcMain.handle('settings:update', (_, partial: Partial<Omit<Settings, 'id'>>) =>
    updateSettings(partial)
  )

  ipcMain.handle('notification:show', (_, { title, body }: { title: string; body: string }) => {
    new Notification({ title, body }).show()
  })
}
