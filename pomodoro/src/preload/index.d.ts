import { ElectronAPI } from '@electron-toolkit/preload'

export interface Project {
  id: number
  name: string
  color: string
  created_at: number
}

export interface Settings {
  id: number
  focus_duration_sec: number
  short_break_sec: number
  long_break_sec: number
  sessions_per_round: number
}

export interface WeeklyRow {
  project_id: number
  project_name: string
  project_color: string
  day: string
  minutes: number
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      listProjects: () => Promise<Project[]>
      createProject: (name: string, color: string) => Promise<Project>
      updateProject: (id: number, name: string, color: string) => Promise<Project>
      deleteProject: (id: number) => Promise<void>
      startSession: (projectId: number | null, durationSec: number) => Promise<{ id: number }>
      completeSession: (id: number) => Promise<void>
      abandonSession: (id: number) => Promise<void>
      getWeeklyStats: () => Promise<WeeklyRow[]>
      getSettings: () => Promise<Settings>
      updateSettings: (partial: Partial<Omit<Settings, 'id'>>) => Promise<Settings>
      showNotification: (title: string, body: string) => Promise<void>
    }
  }
}
