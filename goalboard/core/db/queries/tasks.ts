import { getDb } from '../connection'

export interface Task {
  id: number
  category_id: number
  title: string
  notes: string | null
  position: number
  completed_at: number | null
  created_at: number
}

export function createTask(categoryId: number, title: string): Task {
  const db = getDb()
  const { maxPos } = db
    .prepare('SELECT COALESCE(MAX(position), -1) AS maxPos FROM tasks WHERE category_id = ?')
    .get(categoryId) as { maxPos: number }

  return db
    .prepare('INSERT INTO tasks (category_id, title, position) VALUES (?, ?, ?) RETURNING *')
    .get(categoryId, title, maxPos + 1) as Task
}

export function updateTask(id: number, title: string, notes: string | null): Task {
  return getDb()
    .prepare('UPDATE tasks SET title = ?, notes = ? WHERE id = ? RETURNING *')
    .get(title, notes, id) as Task
}

export function deleteTask(id: number): void {
  getDb().prepare('DELETE FROM tasks WHERE id = ?').run(id)
}

export function setTaskCompleted(id: number, completed: boolean): Task {
  const db = getDb()
  if (completed) {
    return db
      .prepare('UPDATE tasks SET completed_at = unixepoch() WHERE id = ? RETURNING *')
      .get(id) as Task
  }
  return db.prepare('UPDATE tasks SET completed_at = NULL WHERE id = ? RETURNING *').get(id) as Task
}

/** Reassigns category_id for `id` and reindexes position 0..n-1 for the full new column order. */
export function moveTask(id: number, categoryId: number, orderedIds: number[]): void {
  const db = getDb()
  const setCategory = db.prepare('UPDATE tasks SET category_id = ? WHERE id = ?')
  const setPosition = db.prepare('UPDATE tasks SET position = ? WHERE id = ?')
  db.transaction(() => {
    setCategory.run(categoryId, id)
    orderedIds.forEach((taskId, index) => setPosition.run(index, taskId))
  })()
}
