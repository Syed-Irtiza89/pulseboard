import type { Task } from './types'

export const STORAGE_KEY = 'pulseboard.v1'

function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) return false
  const t = value as Record<string, unknown>
  return (
    typeof t.id === 'string' &&
    typeof t.title === 'string' &&
    typeof t.notes === 'string' &&
    typeof t.category === 'string' &&
    typeof t.priority === 'string' &&
    (t.dueDate === null || typeof t.dueDate === 'string') &&
    typeof t.columnId === 'string' &&
    typeof t.sortIndex === 'number' &&
    typeof t.createdAt === 'string' &&
    (t.completedAt === null || typeof t.completedAt === 'string')
  )
}

export function loadBoard(): Task[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return null
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed) || !parsed.every(isTask)) return null
    return parsed
  } catch {
    return null
  }
}

export function saveBoard(tasks: Task[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
}
