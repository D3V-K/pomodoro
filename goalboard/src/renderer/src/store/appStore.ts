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
  addProject: (name: string, color: string, goalDescription: string | null) => Promise<Project>
  updateProject: (
    id: number,
    name: string,
    color: string,
    goalDescription: string | null
  ) => Promise<void>
  removeProject: (id: number) => Promise<void>
  updateSettings: (partial: Partial<Omit<Settings, 'id'>>) => Promise<void>
}

export const useAppStore = create<AppState>((set, get) => ({
  projects: [],
  settings: null,
  activeProjectId: null,

  loadProjects: async () => {
    const projects = await bridge.listProjects()
    set({ projects })
    // Auto-select a project so the board has something to show on first load.
    if (get().activeProjectId === null && projects.length > 0) {
      set({ activeProjectId: projects[0].id })
    }
  },

  loadSettings: async () => {
    const settings = await bridge.getSettings()
    set({ settings })
  },

  setActiveProject: (id) => set({ activeProjectId: id }),

  addProject: async (name, color, goalDescription) => {
    const project = await bridge.createProject(name, color, goalDescription)
    set((state) => ({ projects: [...state.projects, project], activeProjectId: project.id }))
    return project
  },

  updateProject: async (id, name, color, goalDescription) => {
    const updated = await bridge.updateProject(id, name, color, goalDescription)
    set((state) => ({
      projects: state.projects.map((p) => (p.id === id ? updated : p))
    }))
  },

  removeProject: async (id) => {
    await bridge.deleteProject(id)
    set((state) => {
      const projects = state.projects.filter((p) => p.id !== id)
      const activeProjectId =
        state.activeProjectId === id ? (projects[0]?.id ?? null) : state.activeProjectId
      return { projects, activeProjectId }
    })
  },

  updateSettings: async (partial) => {
    const updated = await bridge.updateSettings(partial)
    set({ settings: updated })
  }
}))
