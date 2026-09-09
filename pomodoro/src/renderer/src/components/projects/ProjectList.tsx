import { useState } from 'react'
import { useAppStore } from '../../store/appStore'
import { ProjectForm } from './ProjectForm'
import type { Project } from '../../api/bridge'

export function ProjectList(): React.JSX.Element {
  const { projects, removeProject } = useAppStore()
  const [editing, setEditing] = useState<Project | null>(null)

  if (projects.length === 0) {
    return (
      <p className="text-gray-500 text-sm text-center py-8">
        No projects yet. Create one above.
      </p>
    )
  }

  return (
    <ul className="space-y-2">
      {projects.map((project) => (
        <li key={project.id}>
          {editing?.id === project.id ? (
            <div className="bg-gray-800 rounded-xl p-4">
              <ProjectForm editing={editing} onDone={() => setEditing(null)} />
            </div>
          ) : (
            <div className="flex items-center gap-3 bg-gray-800 rounded-xl px-4 py-3">
              <span
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: project.color }}
              />
              <span className="flex-1 text-white text-sm font-medium">{project.name}</span>
              <button
                onClick={() => setEditing(project)}
                className="text-gray-500 hover:text-gray-300 text-xs transition-colors"
              >
                Edit
              </button>
              <button
                onClick={() => removeProject(project.id)}
                className="text-gray-500 hover:text-red-400 text-xs transition-colors"
              >
                Delete
              </button>
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
