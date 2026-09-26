import { useEffect, useState } from 'react'
import { useAppStore } from './store/appStore'
import { useTimer } from './hooks/useTimer'
import { BoardPage } from './pages/BoardPage'
import { StatsPage } from './pages/StatsPage'
import { ProjectSwitcher } from './components/projects/ProjectSwitcher'
import { TimerStatusBar } from './components/timer/TimerStatusBar'
import { ProjectFocusTotal } from './components/projects/ProjectFocusTotal'
import { SettingsDialog } from './components/settings/SettingsDialog'

type Tab = 'board' | 'stats'

const TABS: { id: Tab; label: string }[] = [
  { id: 'board', label: 'Board' },
  { id: 'stats', label: 'Stats' }
]

function App(): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<Tab>('board')
  const { loadProjects, loadSettings } = useAppStore()

  // Mounted at the app root (not inside a page/dialog) so a running pomodoro or break keeps
  // ticking — and still notifies on completion — no matter which tab or task dialog is open.
  useTimer()

  useEffect(() => {
    loadProjects()
    loadSettings()
  }, [])

  return (
    <div className="flex flex-col h-screen bg-gray-950 text-white select-none">
      <div className="flex items-center justify-between gap-4 border-b border-gray-800 px-4 py-2.5 flex-shrink-0">
        <nav className="flex gap-1 flex-shrink-0">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                activeTab === tab.id
                  ? 'bg-gray-800 text-white'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 min-w-0">
          <TimerStatusBar />
          <ProjectFocusTotal />
          <ProjectSwitcher />
          <SettingsDialog />
        </div>
      </div>

      <main className="flex-1 overflow-hidden">
        {activeTab === 'board' && <BoardPage />}
        {activeTab === 'stats' && <StatsPage />}
      </main>
    </div>
  )
}

export default App
