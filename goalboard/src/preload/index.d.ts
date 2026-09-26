import { ElectronAPI } from '@electron-toolkit/preload'

export interface Project {
  id: number
  name: string
  color: string
  goal_description: string | null
  created_at: number
}

export interface Category {
  id: number
  project_id: number
  name: string
  timer_enabled: number
  position: number
  created_at: number
}

export interface Task {
  id: number
  category_id: number
  title: string
  notes: string | null
  position: number
  completed_at: number | null
  created_at: number
}

export interface BoardTask extends Task {
  total_seconds: number
}

export interface BoardCategory extends Category {
  tasks: BoardTask[]
}

export interface PomodoroSession {
  id: number
  task_id: number
  started_at: number
  ended_at: number | null
  duration_sec: number
  completed: number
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
      createProject: (
        name: string,
        color: string,
        goalDescription: string | null
      ) => Promise<Project>
      updateProject: (
        id: number,
        name: string,
        color: string,
        goalDescription: string | null
      ) => Promise<Project>
      deleteProject: (id: number) => Promise<void>

      getBoard: (projectId: number) => Promise<BoardCategory[]>

      createCategory: (projectId: number, name: string, timerEnabled: boolean) => Promise<Category>
      updateCategory: (id: number, name: string, timerEnabled: boolean) => Promise<Category>
      deleteCategory: (id: number) => Promise<void>
      reorderCategories: (projectId: number, orderedIds: number[]) => Promise<void>

      createTask: (categoryId: number, title: string) => Promise<Task>
      updateTask: (id: number, title: string, notes: string | null) => Promise<Task>
      deleteTask: (id: number) => Promise<void>
      completeTask: (id: number) => Promise<Task>
      reopenTask: (id: number) => Promise<Task>
      moveTask: (id: number, categoryId: number, orderedIds: number[]) => Promise<void>

      startSession: (taskId: number, durationSec: number) => Promise<{ id: number }>
      completeSession: (id: number) => Promise<void>
      abandonSession: (id: number) => Promise<void>
      listTaskSessions: (taskId: number) => Promise<PomodoroSession[]>

      getWeeklyStats: () => Promise<WeeklyRow[]>

      getSettings: () => Promise<Settings>
      updateSettings: (partial: Partial<Omit<Settings, 'id'>>) => Promise<Settings>

      showNotification: (title: string, body: string) => Promise<void>
    }
  }
}
