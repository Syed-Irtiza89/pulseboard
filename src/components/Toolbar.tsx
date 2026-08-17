import type { ReactNode } from 'react'
import { Menu, Plus, Search, X } from 'lucide-react'
import {
  CATEGORIES,
  CATEGORY_LABELS,
  PRIORITIES,
  PRIORITY_LABELS,
  type CategoryFilter,
  type PriorityFilter,
} from '../types'

type ToolbarProps = {
  search: string
  onSearch: (value: string) => void
  category: CategoryFilter
  onCategory: (value: CategoryFilter) => void
  priority: PriorityFilter
  onPriority: (value: PriorityFilter) => void
  onNewTask: () => void
  onOpenSidebar: () => void
}

export function Toolbar({
  search,
  onSearch,
  category,
  onCategory,
  priority,
  onPriority,
  onNewTask,
  onOpenSidebar,
}: ToolbarProps) {
  const hasFilters = search.trim() !== '' || category !== 'all' || priority !== 'all'

  return (
    <header className="flex flex-col gap-3 border-b border-[#e0d5c4] bg-[#fbf7f0]/80 px-4 py-3 backdrop-blur-sm md:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="rounded-lg p-2 text-ink hover:bg-cream-deep md:hidden"
          onClick={onOpenSidebar}
          aria-label="Open sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-semibold tracking-tight text-ink">
            Task board
          </h1>
          <p className="hidden text-xs text-stone-500 sm:block">
            Backlog through Done — drag cards, filter the noise.
          </p>
        </div>
        <button
          type="button"
          onClick={onNewTask}
          className="inline-flex items-center gap-1.5 rounded-lg bg-terracotta px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-terracotta-deep"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New task</span>
        </button>
      </div>

      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <label className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search titles and notes…"
            className="w-full rounded-lg border border-[#e0d5c4] bg-paper py-2 pr-3 pl-9 text-sm text-ink outline-none placeholder:text-stone-400 focus:border-terracotta focus:ring-2 focus:ring-terracotta/20"
          />
        </label>

        <div className="flex flex-wrap items-center gap-1.5">
          <FilterChip
            active={category === 'all'}
            onClick={() => onCategory('all')}
          >
            All
          </FilterChip>
          {CATEGORIES.map((c) => (
            <FilterChip
              key={c}
              active={category === c}
              onClick={() => onCategory(c)}
            >
              {CATEGORY_LABELS[c]}
            </FilterChip>
          ))}
          <span className="mx-1 hidden h-4 w-px bg-[#e0d5c4] sm:inline-block" />
          {PRIORITIES.map((p) => (
            <FilterChip
              key={p}
              active={priority === p}
              onClick={() => onPriority(priority === p ? 'all' : p)}
              strong={p === 'p1' || p === 'p2'}
            >
              {PRIORITY_LABELS[p]}
            </FilterChip>
          ))}
          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                onSearch('')
                onCategory('all')
                onPriority('all')
              }}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs text-stone-500 hover:bg-cream-deep hover:text-ink"
            >
              <X className="h-3 w-3" />
              Clear
            </button>
          ) : null}
        </div>
      </div>
    </header>
  )
}

function FilterChip({
  active,
  onClick,
  children,
  strong = false,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
  strong?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
        active
          ? strong
            ? 'bg-terracotta text-white'
            : 'bg-ink text-[#f6f1e8]'
          : 'bg-paper text-stone-600 ring-1 ring-[#e0d5c4] hover:bg-cream-deep'
      }`}
    >
      {children}
    </button>
  )
}
