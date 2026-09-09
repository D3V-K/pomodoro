import { getDb } from '../connection'

export interface Project {
  id: number
  name: string
  color: string
  created_at: number
}

export function listProjects(): Project[] {
  return getDb().prepare('SELECT * FROM projects ORDER BY created_at ASC').all() as Project[]
}

export function createProject(name: string, color: string): Project {
  return getDb()
    .prepare('INSERT INTO projects (name, color) VALUES (?, ?) RETURNING *')
    .get(name, color) as Project
}

export function updateProject(id: number, name: string, color: string): Project {
  return getDb()
    .prepare('UPDATE projects SET name = ?, color = ? WHERE id = ? RETURNING *')
    .get(name, color, id) as Project
}

export function deleteProject(id: number): void {
  getDb().prepare('DELETE FROM projects WHERE id = ?').run(id)
}
