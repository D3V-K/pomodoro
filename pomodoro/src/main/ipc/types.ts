export interface Project {
  id: number
  name: string
  color: string
  created_at: number
}

export interface Settings {
  id: number
  focus_duration_sec: number
  short_break_sec: number
  long_break_sec: number
  sessions_per_round: number
}

export interface WeeklyRow {
  project_id: number
  project_name: string
  project_color: string
  day: string
  minutes: number
}
