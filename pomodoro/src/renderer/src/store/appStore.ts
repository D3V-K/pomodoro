import { create } from 'zustand'
import * as bridge from '../api/bridge'
import type { Project, Settings } from '../api/bridge'

interface AppState {
  projects: Project[]
  settings: Settings | null
  activeProjectId: number | null

  loadProjects: () => Promise<void>
  loadSettings: () => Promise<void>
  setActiveProject: (id: number | null) => void
  addProject: (name: string, color: string) => Promise<void>
  updateProject: (id: number, name: string, color: string) => Promise<void>
  removeProject: (id: number) => Promise<void>
  updateSettings: (partial: Partial<Omit<Settings, 'id'>>) => Promise<void>
}

export const useAppStore = create<AppState>((set) => ({
  projects: [],
  settings: null,
  activeProjectId: null,

  loadProjects: async () => {
    const projects = await bridge.listProjects()
    set({ projects })
  },

  loadSettings: async () => {
    const settings = await bridge.getSettings()
    set({ settings })
  },

  setActiveProject: (id) => set({ activeProjectId: id }),

  addProject: async (name, color) => {
    const project = await bridge.createProject(name, color)
    set((state) => ({ projects: [...state.projects, project] }))
  },

  updateProject: async (id, name, color) => {
    const updated = await bridge.updateProject(id, name, color)
    set((state) => ({
      projects: state.projects.map((p) => (p.id === id ? updated : p))
    }))
  },

  removeProject: async (id) => {
    await bridge.deleteProject(id)
    set((state) => ({
      projects: state.projects.filter((p) => p.id !== id),
      activeProjectId: state.activeProjectId === id ? null : state.activeProjectId
    }))
  },

  updateSettings: async (partial) => {
    const updated = await bridge.updateSettings(partial)
    set({ settings: updated })
  }
})
)
