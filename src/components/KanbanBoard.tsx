import { useEffect, useMemo, useRef, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type {
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  UniqueIdentifier,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import {
  CheckCircle2,
  Inbox,
  LoaderCircle,
  Plus,
  Sun,
} from 'lucide-react'
import { TaskCard } from './TaskCard'
import {
  COLUMN_IDS,
  COLUMN_LABELS,
  emptyColumns,
  taskMatches,
  tasksToColumns,
  todayISO,
  type CategoryFilter,
  type ColumnId,
  type PriorityFilter,
  type Task,
} from '../types'

type KanbanBoardProps = {
  tasks: Task[]
  search: string
  category: CategoryFilter
  priority: PriorityFilter
  onTasksChange: (tasks: Task[]) => void
  onEdit: (task: Task) => void
  onDelete: (taskId: string) => void
  onAdd: (columnId: ColumnId) => void
}

const COLUMN_ICON = {
  backlog: Inbox,
  today: Sun,
  'in-progress': LoaderCircle,
  done: CheckCircle2,
} as const

function asId(id: UniqueIdentifier): string {
  return String(id)
}

function findContainer(
  id: UniqueIdentifier,
  items: Record<ColumnId, string[]>,
): ColumnId | undefined {
  const sid = asId(id)
  if ((COLUMN_IDS as readonly string[]).includes(sid)) return sid as ColumnId
  return COLUMN_IDS.find((col) => items[col].includes(sid))
}

function visibleColumns(
  tasks: Task[],
  search: string,
  category: CategoryFilter,
  priority: PriorityFilter,
): Record<ColumnId, string[]> {
  const full = tasksToColumns(tasks)
  const cols = emptyColumns()
  const map = new Map(tasks.map((t) => [t.id, t]))
  for (const col of COLUMN_IDS) {
    cols[col] = full[col].filter((id) => {
      const task = map.get(id)
      return task !== undefined && taskMatches(task, search, category, priority)
    })
  }
  return cols
}

function mergeVisibleIntoTasks(
  allTasks: Task[],
  visibleItems: Record<ColumnId, string[]>,
  search: string,
  category: CategoryFilter,
  priority: PriorityFilter,
): Task[] {
  const originalFull = tasksToColumns(allTasks)
  const nextFull = emptyColumns()
  const taskMap = new Map(allTasks.map((t) => [t.id, t]))
  const matches = (id: string) => {
    const t = taskMap.get(id)
    return t !== undefined && taskMatches(t, search, category, priority)
  }

  for (const col of COLUMN_IDS) {
    const orig = originalFull[col]
    const origVisibleSet = new Set(orig.filter(matches))
    const queue = [...visibleItems[col]]
    const movedOut = (id: string) =>
      COLUMN_IDS.some((c) => c !== col && visibleItems[c].includes(id))

    for (const id of orig) {
      if (origVisibleSet.has(id)) {
        const nextId = queue.shift()
        if (nextId !== undefined) nextFull[col].push(nextId)
      } else if (!movedOut(id)) {
        nextFull[col].push(id)
      }
    }
    nextFull[col].push(...queue)
  }

  const seen = new Set<string>()
  for (const col of COLUMN_IDS) {
    nextFull[col] = nextFull[col].filter((id) => {
      if (seen.has(id)) return false
      seen.add(id)
      return true
    })
  }

  const today = todayISO()
  return allTasks.map((t) => {
    const col = COLUMN_IDS.find((c) => nextFull[c].includes(t.id)) ?? t.columnId
    const isDone = col === 'done'
    return {
      ...t,
      columnId: col,
      sortIndex: nextFull[col].indexOf(t.id),
      completedAt: isDone ? (t.completedAt ?? today) : null,
    }
  })
}

export function KanbanBoard({
  tasks,
  search,
  category,
  priority,
  onTasksChange,
  onEdit,
  onDelete,
  onAdd,
}: KanbanBoardProps) {
  const filtered = useMemo(
    () => visibleColumns(tasks, search, category, priority),
    [tasks, search, category, priority],
  )
  const [items, setItems] = useState(filtered)
  const [activeId, setActiveId] = useState<string | null>(null)
  const itemsRef = useRef(items)
  itemsRef.current = items

  useEffect(() => {
    if (activeId === null) setItems(filtered)
  }, [filtered, activeId])

  const taskMap = useMemo(() => new Map(tasks.map((t) => [t.id, t])), [tasks])
  const activeTask = activeId ? (taskMap.get(activeId) ?? null) : null

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function commit(nextVisible: Record<ColumnId, string[]>) {
    onTasksChange(mergeVisibleIntoTasks(tasks, nextVisible, search, category, priority))
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveId(asId(event.active.id))
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event
    if (!over) return

    setItems((prev) => {
      const activeContainer = findContainer(active.id, prev)
      const overContainer = findContainer(over.id, prev)
      if (!activeContainer || !overContainer || activeContainer === overContainer) {
        return prev
      }

      const activeItems = prev[activeContainer]
      const overItems = prev[overContainer]
      const activeKey = asId(active.id)
      const overKey = asId(over.id)
      const overIndex = overItems.indexOf(overKey)

      let newIndex: number
      if (overKey === overContainer) {
        newIndex = overItems.length
      } else {
        const translated = active.rect.current.translated
        const isBelow =
          translated !== null && translated.top > over.rect.top + over.rect.height
        newIndex = overIndex >= 0 ? overIndex + (isBelow ? 1 : 0) : overItems.length
      }

      return {
        ...prev,
        [activeContainer]: activeItems.filter((id) => id !== activeKey),
        [overContainer]: [
          ...overItems.slice(0, newIndex),
          activeKey,
          ...overItems.slice(newIndex),
        ],
      }
    })
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveId(null)
    if (!over) {
      setItems(filtered)
      return
    }

    const current = itemsRef.current
    const activeContainer = findContainer(active.id, current)
    const overContainer = findContainer(over.id, current)
    if (!activeContainer || !overContainer) {
      setItems(filtered)
      return
    }

    if (activeContainer === overContainer) {
      const col = current[activeContainer]
      const oldIndex = col.indexOf(asId(active.id))
      const newIndex = col.indexOf(asId(over.id))
      let next = current
      if (oldIndex >= 0 && newIndex >= 0 && oldIndex !== newIndex) {
        next = {
          ...current,
          [activeContainer]: arrayMove(col, oldIndex, newIndex),
        }
        setItems(next)
      }
      commit(next)
      return
    }

    commit(current)
  }

  function handleDragCancel() {
    setActiveId(null)
    setItems(filtered)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="board-scroll flex h-full min-h-0 gap-3 overflow-x-auto overflow-y-hidden p-4 md:gap-4 md:p-6">
        {COLUMN_IDS.map((columnId) => (
          <BoardColumn
            key={columnId}
            columnId={columnId}
            itemIds={items[columnId]}
            taskMap={taskMap}
            onEdit={onEdit}
            onDelete={onDelete}
            onAdd={onAdd}
          />
        ))}
      </div>
      <DragOverlay>
        {activeTask ? (
          <TaskCard task={activeTask} onEdit={onEdit} onDelete={onDelete} overlay />
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

function BoardColumn({
  columnId,
  itemIds,
  taskMap,
  onEdit,
  onDelete,
  onAdd,
}: {
  columnId: ColumnId
  itemIds: string[]
  taskMap: Map<string, Task>
  onEdit: (task: Task) => void
  onDelete: (taskId: string) => void
  onAdd: (columnId: ColumnId) => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: columnId })
  const Icon = COLUMN_ICON[columnId]

  return (
    <section className="flex h-full w-[min(86vw,320px)] shrink-0 flex-col rounded-2xl border border-[#e0d5c4] bg-[#efe6d6]/70 md:w-[300px]">
      <header className="flex items-center gap-2 px-3 py-3">
        <Icon className="h-4 w-4 text-terracotta" strokeWidth={2.2} />
        <h2 className="flex-1 text-sm font-semibold tracking-tight text-ink">
          {COLUMN_LABELS[columnId]}
        </h2>
        <span className="rounded-full bg-cream px-2 py-0.5 font-mono text-[11px] text-stone-500">
          {itemIds.length}
        </span>
        <button
          type="button"
          onClick={() => onAdd(columnId)}
          className="rounded-md p-1 text-stone-400 hover:bg-paper hover:text-ink"
          aria-label={`Add task to ${COLUMN_LABELS[columnId]}`}
        >
          <Plus className="h-4 w-4" />
        </button>
      </header>
      <div
        ref={setNodeRef}
        className={`flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-2 pb-3 ${
          isOver ? 'bg-terracotta/10' : ''
        }`}
      >
        <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
          {itemIds.map((id) => {
            const task = taskMap.get(id)
            if (!task) return null
            return (
              <TaskCard key={id} task={task} onEdit={onEdit} onDelete={onDelete} />
            )
          })}
        </SortableContext>
        {itemIds.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#d9ccb6] px-3 py-8 text-center text-xs text-stone-400">
            Drop tasks here
          </p>
        ) : null}
      </div>
    </section>
  )
}
