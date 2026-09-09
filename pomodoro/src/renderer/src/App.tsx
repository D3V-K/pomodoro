import { useEffect, useState } from 'react'
import { useAppStore } from './store/appStore'
import { TimerPage } from './pages/TimerPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { StatsPage } from './pages/StatsPage'

type Tab = 'timer' | 'projects' | 'stats'

const TABS: { id: Tab; label: string }[] = [
  { id: 'timer', label: 'Timer' },
  { id: 'projects', label: 'Projects' },
  { id: 'stats', label: 'Stats' }
]

function App(): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<Tab>('timer')
  const { loadProjects, loadSettings } = useAppStore()

  useEffect(() => {
    loadProjects()
    loadSettings()
  }, [])

  return (
    <div className="flex flex-col h-screen bg-gray-950 text-white select-none">
      {/* Tab bar */}
      <nav className="flex border-b border-gray-800 px-4 pt-3 gap-1 flex-shrink-0">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
              activeTab === tab.id
                ? 'text-white border-b-2 border-indigo-500 -mb-px'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Page content */}
      <main className="flex-1 overflow-hidden">
        {activeTab === 'timer' && <TimerPage />}
        {activeTab === 'projects' && <ProjectsPage />}
        {activeTab === 'stats' && <StatsPage />}
      </main>
    </div>
  )
}

export default App
