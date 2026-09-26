// Type helpers derived from the contextBridge-typed window.api
export type Project = Awaited<ReturnType<typeof window.api.listProjects>>[number]
export type BoardCategory = Awaited<ReturnType<typeof window.api.getBoard>>[number]
export type BoardTask = BoardCategory['tasks'][number]
export type Settings = Awaited<ReturnType<typeof window.api.getSettings>>
export type WeeklyRow = Awaited<ReturnType<typeof window.api.getWeeklyStats>>[number]
export type PomodoroSession = Awaited<ReturnType<typeof window.api.listTaskSessions>>[number]

export const listProjects = (): ReturnType<typeof window.api.listProjects> =>
  window.api.listProjects()
export const createProject = (
  name: string,
  color: string,
  goalDescription: string | null
): ReturnType<typeof window.api.createProject> =>
  window.api.createProject(name, color, goalDescription)
export const updateProject = (
  id: number,
  name: string,
  color: string,
  goalDescription: string | null
): ReturnType<typeof window.api.updateProject> =>
  window.api.updateProject(id, name, color, goalDescription)
export const deleteProject = (id: number): ReturnType<typeof window.api.deleteProject> =>
  window.api.deleteProject(id)

export const getBoard = (projectId: number): ReturnType<typeof window.api.getBoard> =>
  window.api.getBoard(projectId)

export const createCategory = (
  projectId: number,
  name: string,
  timerEnabled: boolean
): ReturnType<typeof window.api.createCategory> =>
  window.api.createCategory(projectId, name, timerEnabled)
export const updateCategory = (
  id: number,
  name: string,
  timerEnabled: boolean
): ReturnType<typeof window.api.updateCategory> => window.api.updateCategory(id, name, timerEnabled)
export const deleteCategory = (id: number): ReturnType<typeof window.api.deleteCategory> =>
  window.api.deleteCategory(id)
export const reorderCategories = (
  projectId: number,
  orderedIds: number[]
): ReturnType<typeof window.api.reorderCategories> =>
  window.api.reorderCategories(projectId, orderedIds)

export const createTask = (
  categoryId: number,
  title: string
): ReturnType<typeof window.api.createTask> => window.api.createTask(categoryId, title)
export const updateTask = (
  id: number,
  title: string,
  notes: string | null
): ReturnType<typeof window.api.updateTask> => window.api.updateTask(id, title, notes)
export const deleteTask = (id: number): ReturnType<typeof window.api.deleteTask> =>
  window.api.deleteTask(id)
export const completeTask = (id: number): ReturnType<typeof window.api.completeTask> =>
  window.api.completeTask(id)
export const reopenTask = (id: number): ReturnType<typeof window.api.reopenTask> =>
  window.api.reopenTask(id)
export const moveTask = (
  id: number,
  categoryId: number,
  orderedIds: number[]
): ReturnType<typeof window.api.moveTask> => window.api.moveTask(id, categoryId, orderedIds)

export const startSession = (
  taskId: number,
  durationSec: number
): ReturnType<typeof window.api.startSession> => window.api.startSession(taskId, durationSec)
export const completeSession = (id: number): ReturnType<typeof window.api.completeSession> =>
  window.api.completeSession(id)
export const abandonSession = (id: number): ReturnType<typeof window.api.abandonSession> =>
  window.api.abandonSession(id)
export const listTaskSessions = (taskId: number): ReturnType<typeof window.api.listTaskSessions> =>
  window.api.listTaskSessions(taskId)

export const getWeeklyStats = (): ReturnType<typeof window.api.getWeeklyStats> =>
  window.api.getWeeklyStats()

export const getSettings = (): ReturnType<typeof window.api.getSettings> => window.api.getSettings()
export const updateSettings = (
  partial: Partial<Omit<Settings, 'id'>>
): ReturnType<typeof window.api.updateSettings> => window.api.updateSettings(partial)

export const showNotification = (
  title: string,
  body: string
): ReturnType<typeof window.api.showNotification> => window.api.showNotification(title, body)
