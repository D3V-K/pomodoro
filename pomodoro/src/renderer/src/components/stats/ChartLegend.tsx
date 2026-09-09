interface LegendProps {
  projects: { name: string; color: string }[]
}

export function ChartLegend({ projects }: LegendProps): React.JSX.Element {
  if (projects.length === 0) return <></>

  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 justify-center">
      {projects.map((p) => (
        <div key={p.name} className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: p.color }} />
          <span className="text-xs text-gray-400">{p.name}</span>
        </div>
      ))}
    </div>
  )
}
