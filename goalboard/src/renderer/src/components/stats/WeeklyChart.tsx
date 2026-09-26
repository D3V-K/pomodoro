import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import * as bridge from '../../api/bridge'
import type { WeeklyRow } from '../../api/bridge'
import { ChartLegend } from './ChartLegend'

type ChartEntry = { day: string; [project: string]: string | number }

const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function getLast7Days(): string[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - 6 + i)
    return d.toISOString().slice(0, 10)
  })
}

function dayLabel(iso: string): string {
  const d = new Date(iso + 'T12:00:00')
  return `${DAY_SHORT[d.getDay()]} ${d.getDate()}`
}

function buildChartData(rows: WeeklyRow[]): {
  data: ChartEntry[]
  projects: { name: string; color: string }[]
} {
  const days = getLast7Days()

  const projectMap = new Map<string, string>()
  rows.forEach((r) => projectMap.set(r.project_name, r.project_color))

  const dataMap = new Map<string, ChartEntry>()
  days.forEach((iso) => {
    dataMap.set(iso, { day: dayLabel(iso) })
  })

  rows.forEach((r) => {
    const entry = dataMap.get(r.day)
    if (entry) entry[r.project_name] = r.minutes
  })

  return {
    data: days.map((iso) => dataMap.get(iso)!),
    projects: Array.from(projectMap.entries()).map(([name, color]) => ({ name, color }))
  }
}

export function WeeklyChart(): React.JSX.Element {
  const [rows, setRows] = useState<WeeklyRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    bridge.getWeeklyStats().then((data) => {
      if (cancelled) return
      setRows(data)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) {
    return <div className="text-gray-500 text-sm text-center py-12">Loading...</div>
  }

  const { data, projects } = buildChartData(rows)

  if (projects.length === 0) {
    return (
      <div className="text-gray-500 text-sm text-center py-12">
        No focus sessions recorded yet this week.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
          <XAxis
            dataKey="day"
            tick={{ fill: '#9ca3af', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#9ca3af', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}m`}
          />
          <Tooltip
            contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: 8 }}
            labelStyle={{ color: '#e5e7eb', marginBottom: 4 }}
            itemStyle={{ color: '#d1d5db' }}
            formatter={(value) => [`${value} min`, '']}
          />
          {projects.map((p, i) => (
            <Bar
              key={p.name}
              dataKey={p.name}
              stackId="a"
              fill={p.color}
              radius={i === projects.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
      <ChartLegend projects={projects} />
    </div>
  )
}
