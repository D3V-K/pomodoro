import { useAppStore } from '../../store/appStore'
import { useBoardStore } from '../../store/boardStore'
import { formatDuration } from '../../lib/format'

/**
 * Total completed focus time across every task in the active project, regardless of which column
 * the task now sits in. Derived from the board store, so it updates as soon as a session completes.
 */
export function ProjectFocusTotal(): React.JSX.Element | null {
  const activeProjectId = useAppStore((s) => s.activeProjectId)
  const totalSeconds = useBoardStore((s) =>
    s.categories.reduce(
      (sum, c) => sum + c.tasks.reduce((taskSum, t) => taskSum + t.total_seconds, 0),
      0
    )
  )

  if (activeProjectId === null) return null

  return (
    <div
      title="Total focused time in this project"
      className="flex flex-col leading-tight bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 flex-shrink-0"
    >
      <span className="text-xs text-gray-400">Focused</span>
      <span className="font-mono font-semibold text-white tabular-nums">
        {formatDuration(totalSeconds)}
      </span>
    </div>
  )
}
