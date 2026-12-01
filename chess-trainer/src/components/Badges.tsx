import type { Difficulty, Side } from '../types'
import { difficultyLabel, sideLabel } from '../lib/labels'

const diffStyle: Record<Difficulty, string> = {
  beginner: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
  intermediate: 'bg-amber-500/15 text-amber-300 ring-amber-500/30',
  advanced: 'bg-rose-500/15 text-rose-300 ring-rose-500/30',
}

export function DifficultyBadge({ value }: { value: Difficulty }) {
  return (
    <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${diffStyle[value]}`}>
      {difficultyLabel[value]}
    </span>
  )
}

export function SideBadge({ value }: { value: Side }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted">
      <span
        className={`inline-block h-3 w-3 rounded-full ring-1 ${value === 'white' ? 'bg-[#f0f0f0] ring-white/40' : 'bg-[#1a1a1a] ring-white/30'}`}
      />
      {sideLabel[value]}
    </span>
  )
}

export function TagChip({ tag, active, onClick }: { tag: string; active?: boolean; onClick?: () => void }) {
  const cls = `inline-flex items-center rounded-full px-2 py-0.5 text-[11px] transition ${
    active ? 'bg-accent text-black font-semibold' : 'bg-white/5 text-muted hover:bg-white/10 hover:text-fg'
  }`
  return onClick ? (
    <button type="button" className={cls} onClick={onClick}>
      #{tag}
    </button>
  ) : (
    <span className={cls}>#{tag}</span>
  )
}

export function ProgressBar({ value, max }: { value: number; max: number }) {
  const pct = max ? Math.round((value / max) * 100) : 0
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
      <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
    </div>
  )
}
