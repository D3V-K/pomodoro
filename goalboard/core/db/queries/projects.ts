import { getDb } from '../connection'

export interface Project {
  id: number
  name: string
  color: string
  goal_description: string | null
  created_at: number
}

export function listProjects(): Project[] {
  return getDb().prepare('SELECT * FROM projects ORDER BY created_at ASC').all() as Project[]
}

export function createProject(
  name: string,
  color: string,
  goalDescription: string | null
): Project {
  return getDb()
    .prepare('INSERT INTO projects (name, color, goal_description) VALUES (?, ?, ?) RETURNING *')
    .get(name, color, goalDescription) as Project
}

export function updateProject(
  id: number,
  name: string,
  color: string,
  goalDescription: string | null
): Project {
  return getDb()
    .prepare(
      'UPDATE projects SET name = ?, color = ?, goal_description = ? WHERE id = ? RETURNING *'
    )
    .get(name, color, goalDescription, id) as Project
}

export function deleteProject(id: number): void {
  getDb().prepare('DELETE FROM projects WHERE id = ?').run(id)
}
