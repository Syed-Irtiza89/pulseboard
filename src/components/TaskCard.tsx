import { useRef, type CSSProperties } from 'react'
import type { DraggableAttributes, DraggableSyntheticListeners } from '@dnd-kit/core'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Calendar, GripVertical, Trash2 } from 'lucide-react'
import {
  CATEGORY_LABELS,
  PRIORITY_BAR,
  PRIORITY_CHIP,
  PRIORITY_LABELS,
  formatDue,
  isOverdue,
  type Task,
} from '../types'

type TaskCardProps = {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (taskId: string) => void
  overlay?: boolean
}

export function TaskCard({ task, onEdit, onDelete, overlay = false }: TaskCardProps) {
  if (overlay) {
    return <TaskCardVisual task={task} onEdit={onEdit} onDelete={onDelete} overlay />
  }
  return <SortableTaskCard task={task} onEdit={onEdit} onDelete={onDelete} />
}

function SortableTaskCard({
  task,
  onEdit,
  onDelete,
}: {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (taskId: string) => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id })
  const skipClick = useRef(false)
  if (isDragging) skipClick.current = true

  return (
    <TaskCardVisual
      task={task}
      onEdit={(next) => {
        if (skipClick.current) {
          skipClick.current = false
          return
        }
        onEdit(next)
      }}
      onDelete={onDelete}
      setNodeRef={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      attributes={attributes}
      listeners={listeners}
      isDragging={isDragging}
    />
  )
}

function TaskCardVisual({
  task,
  onEdit,
  onDelete,
  overlay = false,
  setNodeRef,
  style,
  attributes,
  listeners,
  isDragging = false,
}: {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (taskId: string) => void
  overlay?: boolean
  setNodeRef?: (node: HTMLElement | null) => void
  style?: CSSProperties
  attributes?: DraggableAttributes
  listeners?: DraggableSyntheticListeners
  isDragging?: boolean
}) {
  const overdue = isOverdue(task)

  return (
    <article
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`group relative cursor-grab touch-none rounded-xl border border-[#e8dfd0] bg-paper shadow-[0_1px_2px_rgba(28,25,23,0.06)] active:cursor-grabbing ${
        overlay ? 'pointer-events-none rotate-1 shadow-xl' : ''
      } ${isDragging ? 'opacity-40' : ''}`}
      onClick={() => {
        if (!overlay && !isDragging) onEdit(task)
      }}
    >
      <span
        className={`absolute top-3 bottom-3 left-0 w-[3px] rounded-r ${PRIORITY_BAR[task.priority]}`}
      />
      <div className="flex gap-1 pr-2 pl-3">
        <span className="mt-3 shrink-0 text-stone-300">
          <GripVertical className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1 py-3 text-left">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide ${PRIORITY_CHIP[task.priority]}`}
            >
              {PRIORITY_LABELS[task.priority]}
            </span>
            <span className="rounded bg-cream-deep px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-stone-600 uppercase">
              {CATEGORY_LABELS[task.category]}
            </span>
            {task.dueDate ? (
              <span
                className={`inline-flex items-center gap-1 text-[11px] ${
                  overdue ? 'font-semibold text-terracotta' : 'text-stone-500'
                }`}
              >
                <Calendar className="h-3 w-3" />
                {overdue ? 'Overdue · ' : ''}
                {formatDue(task.dueDate)}
              </span>
            ) : null}
          </div>
          <h3 className="mt-1.5 text-sm font-semibold tracking-tight text-ink">{task.title}</h3>
          {task.notes ? (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-500">{task.notes}</p>
          ) : null}
        </div>
        {overlay ? null : (
          <button
            type="button"
            className="mt-2.5 h-7 w-7 shrink-0 rounded-md text-stone-300 opacity-0 transition group-hover:opacity-100 hover:bg-red-50 hover:text-terracotta"
            aria-label={`Delete ${task.title}`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation()
              onDelete(task.id)
            }}
          >
            <Trash2 className="mx-auto h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </article>
  )
}
