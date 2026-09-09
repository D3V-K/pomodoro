import { useState } from 'react'
import { ProjectList } from '../components/projects/ProjectList'
import { ProjectForm } from '../components/projects/ProjectForm'

export function ProjectsPage(): React.JSX.Element {
  const [creating, setCreating] = useState(false)

  return (
    <div className="h-full overflow-y-auto px-6 py-6">
      <div className="max-w-md mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-white font-semibold text-lg">Projects</h2>
          {!creating && (
            <button
              onClick={() => setCreating(true)}
              className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors"
            >
              + New
            </button>
          )}
        </div>

        {creating && (
          <div className="bg-gray-800 rounded-xl p-4">
            <ProjectForm onDone={() => setCreating(false)} />
          </div>
        )}

        <ProjectList />
      </div>
    </div>
  )
}
