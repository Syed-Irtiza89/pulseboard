import { useCallback, useMemo, useState } from 'react'
import { KanbanBoard } from './components/KanbanBoard'
import { Sidebar } from './components/Sidebar'
import { TaskModal } from './components/TaskModal'
import { Toolbar } from './components/Toolbar'
import { createSeedTasks } from './seed'
import { loadBoard, saveBoard } from './storage'
import {
  createId,
  draftFromTask,
  emptyDraft,
  isOverdue,
  todayISO,
  type CategoryFilter,
  type ColumnId,
  type PriorityFilter,
  type Task,
  type TaskDraft,
} from './types'

function readInitialTasks(): Task[] {
  const loaded = loadBoard()
  if (loaded !== null) return loaded
  const seeded = createSeedTasks()
  saveBoard(seeded)
  return seeded
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(readInitialTasks)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [priority, setPriority] = useState<PriorityFilter>('all')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [modal, setModal] = useState<
    | { mode: 'create'; draft: TaskDraft }
    | { mode: 'edit'; taskId: string; draft: TaskDraft }
    | null
  >(null)

  const persist = useCallback((next: Task[]) => {
    setTasks(next)
    saveBoard(next)
  }, [])

  const today = todayISO()
  const stats = useMemo(() => {
    const open = tasks.filter((t) => t.columnId !== 'done').length
    const overdue = tasks.filter((t) => isOverdue(t, today)).length
    const completedToday = tasks.filter(
      (t) => t.columnId === 'done' && t.completedAt === today,
    ).length
    return { open, overdue, completedToday }
  }, [tasks, today])

  const overdueTasks = useMemo(
    () => tasks.filter((t) => isOverdue(t, today)),
    [tasks, today],
  )

  function openCreate(columnId: ColumnId = 'today') {
    setModal({ mode: 'create', draft: emptyDraft(columnId) })
  }

  function openEdit(task: Task) {
    setModal({ mode: 'edit', taskId: task.id, draft: draftFromTask(task) })
  }

  function deleteTask(taskId: string) {
    persist(tasks.filter((t) => t.id !== taskId))
    setModal(null)
  }

  function saveDraft(draft: TaskDraft) {
    if (modal === null) return
    if (modal.mode === 'create') {
      const task: Task = {
        id: createId(),
        title: draft.title,
        notes: draft.notes,
        category: draft.category,
        priority: draft.priority,
        dueDate: draft.dueDate,
        columnId: draft.columnId,
        sortIndex: tasks.filter((t) => t.columnId === draft.columnId).length,
        createdAt: new Date().toISOString(),
        completedAt: draft.columnId === 'done' ? today : null,
      }
      persist([...tasks, task])
    } else {
      persist(
        tasks.map((t) => {
          if (t.id !== modal.taskId) return t
          const movingTo = draft.columnId
          const sortIndex =
            t.columnId === movingTo
              ? t.sortIndex
              : tasks.filter((other) => other.columnId === movingTo).length
          const isDone = movingTo === 'done'
          return {
            ...t,
            title: draft.title,
            notes: draft.notes,
            category: draft.category,
            priority: draft.priority,
            dueDate: draft.dueDate,
            columnId: movingTo,
            sortIndex,
            completedAt: isDone ? (t.completedAt ?? today) : null,
          }
        }),
      )
    }
    setModal(null)
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-cream text-ink">
      <Sidebar
        stats={stats}
        overdueTasks={overdueTasks}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Toolbar
          search={search}
          onSearch={setSearch}
          category={category}
          onCategory={setCategory}
          priority={priority}
          onPriority={setPriority}
          onNewTask={() => openCreate('today')}
          onOpenSidebar={() => setSidebarOpen(true)}
        />
        <main className="min-h-0 flex-1">
          <KanbanBoard
            tasks={tasks}
            search={search}
            category={category}
            priority={priority}
            onTasksChange={persist}
            onEdit={openEdit}
            onDelete={deleteTask}
            onAdd={openCreate}
          />
        </main>
      </div>
      {modal ? (
        <TaskModal
          key={modal.mode === 'edit' ? modal.taskId : 'create'}
          mode={modal.mode}
          initial={modal.draft}
          onClose={() => setModal(null)}
          onSave={saveDraft}
          onDelete={
            modal.mode === 'edit' ? () => deleteTask(modal.taskId) : undefined
          }
        />
      ) : null}
    </div>
  )
}
