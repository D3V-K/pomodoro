import { getDb } from '../connection'

export interface Category {
  id: number
  project_id: number
  name: string
  timer_enabled: number
  position: number
  created_at: number
}

export function createCategory(projectId: number, name: string, timerEnabled: boolean): Category {
  const db = getDb()
  const { maxPos } = db
    .prepare('SELECT COALESCE(MAX(position), -1) AS maxPos FROM categories WHERE project_id = ?')
    .get(projectId) as { maxPos: number }

  return db
    .prepare(
      'INSERT INTO categories (project_id, name, timer_enabled, position) VALUES (?, ?, ?, ?) RETURNING *'
    )
    .get(projectId, name, timerEnabled ? 1 : 0, maxPos + 1) as Category
}

export function updateCategory(id: number, name: string, timerEnabled: boolean): Category {
  return getDb()
    .prepare('UPDATE categories SET name = ?, timer_enabled = ? WHERE id = ? RETURNING *')
    .get(name, timerEnabled ? 1 : 0, id) as Category
}

export function deleteCategory(id: number): void {
  getDb().prepare('DELETE FROM categories WHERE id = ?').run(id)
}

export function reorderCategories(projectId: number, orderedIds: number[]): void {
  const db = getDb()
  const update = db.prepare('UPDATE categories SET position = ? WHERE id = ? AND project_id = ?')
  db.transaction(() => {
    orderedIds.forEach((id, index) => update.run(index, id, projectId))
  })()
}
