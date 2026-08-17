import type { ReactNode } from 'react'
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  CircleDot,
  X,
} from 'lucide-react'
import { isOverdue, todayISO, type Task } from '../types'

export type BoardStats = {
  open: number
  overdue: number
  completedToday: number
}

type SidebarProps = {
  stats: BoardStats
  overdueTasks: Task[]
  open: boolean
  onClose: () => void
}

export function Sidebar({ stats, overdueTasks, open, onClose }: SidebarProps) {
  const today = todayISO()

  return (
    <>
      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-ink/50 md:hidden"
          aria-label="Close sidebar"
          onClick={onClose}
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[272px] shrink-0 flex-col bg-ink text-[#f6f1e8] shadow-2xl transition-transform duration-200 md:static md:z-0 md:translate-x-0 md:shadow-none ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-terracotta">
                <Activity className="h-4 w-4 text-white" strokeWidth={2.4} />
              </span>
              <div>
                <p className="text-[11px] font-semibold tracking-[0.22em] text-terracotta uppercase">
                  Pulseboard
                </p>
                <p className="font-semibold tracking-tight text-[#f6f1e8]">
                  Daily command
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-stone-400">
              Warm board, ink sidebar. Drag work where it belongs.
            </p>
          </div>
          <button
            type="button"
            className="rounded-md p-1 text-stone-400 hover:bg-white/10 hover:text-white md:hidden"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-5">
          <p className="px-1 text-[11px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
            Pulse
          </p>

          <StatCard
            icon={<CircleDot className="h-4 w-4 text-amber" />}
            label="Open"
            value={stats.open}
            hint="Not yet done"
          />
          <StatCard
            icon={<AlertTriangle className="h-4 w-4 text-terracotta" />}
            label="Overdue"
            value={stats.overdue}
            hint="Past due, still open"
            accent={stats.overdue > 0}
          />
          <StatCard
            icon={<CheckCircle2 className="h-4 w-4 text-emerald-400" />}
            label="Completed today"
            value={stats.completedToday}
            hint="Moved to Done today"
          />

          <div className="mt-2 rounded-xl border border-white/10 bg-ink-soft p-3">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
              Needs attention
            </p>
            {overdueTasks.length === 0 ? (
              <p className="mt-2 text-sm text-stone-400">Nothing overdue. Nice.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {overdueTasks.slice(0, 4).map((task) => (
                  <li key={task.id} className="text-sm leading-snug">
                    <span className="text-[#f6f1e8]">{task.title}</span>
                    {task.dueDate && isOverdue(task, today) ? (
                      <span className="mt-0.5 block text-[11px] text-terracotta">
                        Due {task.dueDate}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <p className="border-t border-white/10 px-5 py-4 text-[11px] text-stone-500">
          Saved locally · pulseboard.v1
        </p>
      </aside>
    </>
  )
}

function StatCard({
  icon,
  label,
  value,
  hint,
  accent = false,
}: {
  icon: ReactNode
  label: string
  value: number
  hint: string
  accent?: boolean
}) {
  return (
    <div
      className={`rounded-xl border px-3 py-3 ${
        accent
          ? 'border-terracotta/40 bg-terracotta/10'
          : 'border-white/10 bg-ink-soft'
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-xs font-medium text-stone-400">
          {icon}
          {label}
        </span>
        <span className="font-mono text-2xl font-semibold tracking-tight text-[#f6f1e8]">
          {value}
        </span>
      </div>
      <p className="mt-1 text-[11px] text-stone-500">{hint}</p>
    </div>
  )
}
