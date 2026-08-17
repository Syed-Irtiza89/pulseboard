import { useEffect, useId, useState, type FormEvent } from 'react'
import { Trash2, X } from 'lucide-react'
import {
  CATEGORIES,
  CATEGORY_LABELS,
  COLUMN_IDS,
  COLUMN_LABELS,
  PRIORITIES,
  PRIORITY_CHIP,
  PRIORITY_LABELS,
  type ColumnId,
  type TaskDraft,
} from '../types'

type TaskModalProps = {
  mode: 'create' | 'edit'
  initial: TaskDraft
  onClose: () => void
  onSave: (draft: TaskDraft) => void
  onDelete?: () => void
}

export function TaskModal({ mode, initial, onClose, onSave, onDelete }: TaskModalProps) {
  const titleId = useId()
  const [draft, setDraft] = useState<TaskDraft>(initial)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const title = draft.title.trim()
    if (!title) {
      setError('Give this task a title.')
      return
    }
    onSave({ ...draft, title, notes: draft.notes.trim() })
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/50 p-0 sm:items-center sm:p-4">
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        aria-label="Close dialog"
        onClick={onClose}
      />
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onSubmit={handleSubmit}
        className="relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-paper shadow-2xl sm:rounded-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#e8dfd0] px-5 py-4">
          <h2 id={titleId} className="text-base font-semibold tracking-tight text-ink">
            {mode === 'create' ? 'New task' : 'Edit task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-stone-400 hover:bg-cream-deep hover:text-ink"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <label className="block">
            <span className="text-xs font-semibold tracking-wide text-stone-600 uppercase">
              Title
            </span>
            <input
              autoFocus
              value={draft.title}
              onChange={(e) => {
                setDraft({ ...draft, title: e.target.value })
                setError(null)
              }}
              placeholder="What needs doing?"
              className="mt-1 w-full rounded-lg border border-[#e0d5c4] bg-cream px-3 py-2 text-sm text-ink outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20"
            />
            {error ? <p className="mt-1 text-xs text-terracotta">{error}</p> : null}
          </label>

          <label className="block">
            <span className="text-xs font-semibold tracking-wide text-stone-600 uppercase">
              Notes
            </span>
            <textarea
              value={draft.notes}
              onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
              rows={3}
              placeholder="Context, links, the actual next step…"
              className="mt-1 w-full resize-y rounded-lg border border-[#e0d5c4] bg-cream px-3 py-2 text-sm text-ink outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20"
            />
          </label>

          <fieldset>
            <legend className="text-xs font-semibold tracking-wide text-stone-600 uppercase">
              Category
            </legend>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setDraft({ ...draft, category: c })}
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    draft.category === c
                      ? 'bg-ink text-[#f6f1e8]'
                      : 'bg-cream ring-1 ring-[#e0d5c4] text-stone-600'
                  }`}
                >
                  {CATEGORY_LABELS[c]}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-xs font-semibold tracking-wide text-stone-600 uppercase">
              Priority
            </legend>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {PRIORITIES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setDraft({ ...draft, priority: p })}
                  className={`rounded-full px-3 py-1 text-xs font-bold tracking-wide ${
                    draft.priority === p
                      ? PRIORITY_CHIP[p]
                      : 'bg-cream ring-1 ring-[#e0d5c4] text-stone-600'
                  }`}
                >
                  {PRIORITY_LABELS[p]}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold tracking-wide text-stone-600 uppercase">
                Due date
              </span>
              <input
                type="date"
                value={draft.dueDate ?? ''}
                onChange={(e) =>
                  setDraft({ ...draft, dueDate: e.target.value === '' ? null : e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-[#e0d5c4] bg-cream px-3 py-2 text-sm text-ink outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold tracking-wide text-stone-600 uppercase">
                Column
              </span>
              <select
                value={draft.columnId}
                onChange={(e) =>
                  setDraft({ ...draft, columnId: e.target.value as ColumnId })
                }
                className="mt-1 w-full rounded-lg border border-[#e0d5c4] bg-cream px-3 py-2 text-sm text-ink outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20"
              >
                {COLUMN_IDS.map((id) => (
                  <option key={id} value={id}>
                    {COLUMN_LABELS[id]}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-[#e8dfd0] px-5 py-3">
          {mode === 'edit' && onDelete ? (
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-terracotta hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-3 py-2 text-sm font-medium text-stone-600 hover:bg-cream-deep"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-terracotta px-4 py-2 text-sm font-semibold text-white hover:bg-terracotta-deep"
            >
              {mode === 'create' ? 'Create task' : 'Save changes'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
