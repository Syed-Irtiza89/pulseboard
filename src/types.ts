export const COLUMN_IDS = ['backlog', 'today', 'in-progress', 'done'] as const
export type ColumnId = (typeof COLUMN_IDS)[number]

export const COLUMN_LABELS: Record<ColumnId, string> = {
  backlog: 'Backlog',
  today: 'Today',
  'in-progress': 'In Progress',
  done: 'Done',
}

export const CATEGORIES = ['work', 'personal', 'learning', 'health'] as const
export type Category = (typeof CATEGORIES)[number]

export const CATEGORY_LABELS: Record<Category, string> = {
  work: 'Work',
  personal: 'Personal',
  learning: 'Learning',
  health: 'Health',
}

export const PRIORITIES = ['p1', 'p2', 'p3', 'p4'] as const
export type Priority = (typeof PRIORITIES)[number]

export const PRIORITY_LABELS: Record<Priority, string> = {
  p1: 'P1',
  p2: 'P2',
  p3: 'P3',
  p4: 'P4',
}

export const PRIORITY_CHIP: Record<Priority, string> = {
  p1: 'bg-terracotta text-white',
  p2: 'bg-amber text-white',
  p3: 'bg-[#92650a] text-white',
  p4: 'bg-stone-500 text-white',
}

export const PRIORITY_BAR: Record<Priority, string> = {
  p1: 'bg-terracotta',
  p2: 'bg-amber',
  p3: 'bg-[#92650a]',
  p4: 'bg-stone-400',
}

export type Task = {
  id: string
  title: string
  notes: string
  category: Category
  priority: Priority
  dueDate: string | null
  columnId: ColumnId
  sortIndex: number
  createdAt: string
  completedAt: string | null
}

export type TaskDraft = {
  title: string
  notes: string
  category: Category
  priority: Priority
  dueDate: string | null
  columnId: ColumnId
}

export type CategoryFilter = Category | 'all'
export type PriorityFilter = Priority | 'all'

export function todayISO(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDaysISO(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00`)
  d.setDate(d.getDate() + days)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function formatDue(iso: string): string {
  const d = new Date(`${iso}T12:00:00`)
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export function isOverdue(task: Task, today: string = todayISO()): boolean {
  return task.columnId !== 'done' && task.dueDate !== null && task.dueDate < today
}

export function emptyColumns(): Record<ColumnId, string[]> {
  return {
    backlog: [],
    today: [],
    'in-progress': [],
    done: [],
  }
}

export function tasksToColumns(tasks: Task[]): Record<ColumnId, string[]> {
  const grouped: Record<ColumnId, Task[]> = {
    backlog: [],
    today: [],
    'in-progress': [],
    done: [],
  }
  for (const task of tasks) {
    grouped[task.columnId].push(task)
  }
  const cols = emptyColumns()
  for (const col of COLUMN_IDS) {
    grouped[col].sort((a, b) => a.sortIndex - b.sortIndex)
    cols[col] = grouped[col].map((t) => t.id)
  }
  return cols
}

export function taskMatches(
  task: Task,
  search: string,
  category: CategoryFilter,
  priority: PriorityFilter,
): boolean {
  if (category !== 'all' && task.category !== category) return false
  if (priority !== 'all' && task.priority !== priority) return false
  const q = search.trim().toLowerCase()
  if (!q) return true
  return (
    task.title.toLowerCase().includes(q) || task.notes.toLowerCase().includes(q)
  )
}

export function createId(): string {
  return crypto.randomUUID()
}

export function draftFromTask(task: Task): TaskDraft {
  return {
    title: task.title,
    notes: task.notes,
    category: task.category,
    priority: task.priority,
    dueDate: task.dueDate,
    columnId: task.columnId,
  }
}

export function emptyDraft(columnId: ColumnId): TaskDraft {
  return {
    title: '',
    notes: '',
    category: 'work',
    priority: 'p3',
    dueDate: null,
    columnId,
  }
}
