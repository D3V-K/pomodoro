import { getDb } from '../connection'

export interface WeeklyRow {
  project_id: number
  project_name: string
  project_color: string
  day: string
  minutes: number
}

export function getWeeklyStats(): WeeklyRow[] {
  return getDb()
    .prepare(
      `SELECT
        p.id          AS project_id,
        p.name        AS project_name,
        p.color       AS project_color,
        date(s.started_at, 'unixepoch', 'localtime') AS day,
        ROUND(SUM(s.duration_sec) / 60.0, 1)         AS minutes
      FROM pomodoro_sessions s
      JOIN tasks t      ON t.id = s.task_id
      JOIN categories c ON c.id = t.category_id
      JOIN projects p   ON p.id = c.project_id
      WHERE s.completed = 1
        AND s.started_at >= strftime('%s', date('now', 'localtime', '-6 days'))
      GROUP BY p.id, day
      ORDER BY day, p.id`
    )
    .all() as WeeklyRow[]
}
