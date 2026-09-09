import { WeeklyChart } from '../components/stats/WeeklyChart'

export function StatsPage(): React.JSX.Element {
  return (
    <div className="h-full overflow-y-auto px-6 py-6">
      <div className="max-w-lg mx-auto space-y-6">
        <h2 className="text-white font-semibold text-lg">This Week</h2>
        <WeeklyChart />
      </div>
    </div>
  )
}
