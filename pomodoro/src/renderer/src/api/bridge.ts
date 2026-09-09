// Type helpers derived from the contextBridge-typed window.api
export type Project = Awaited<ReturnType<typeof window.api.listProjects>>[number]
export type Settings = Awaited<ReturnType<typeof window.api.getSettings>>
export type WeeklyRow = Awaited<ReturnType<typeof window.api.getWeeklyStats>>[number]

export const listProjects = () => window.api.listProjects()
export const createProject = (name: string, color: string) =>
  window.api.createProject(name, color)
export const updateProject = (id: number, name: string, color: string) =>
  window.api.updateProject(id, name, color)
export const deleteProject = (id: number) => window.api.deleteProject(id)

export const startSession = (projectId: number | null, durationSec: number) =>
  window.api.startSession(projectId, durationSec)
export const completeSession = (id: number) => window.api.completeSession(id)
export const abandonSession = (id: number) => window.api.abandonSession(id)

export const getWeeklyStats = () => window.api.getWeeklyStats()

export const getSettings = () => window.api.getSettings()
export const updateSettings = (partial: Partial<Omit<Settings, 'id'>>) =>
  window.api.updateSettings(partial)

export const showNotification = (title: string, body: string) =>
  window.api.showNotification(title, body)
