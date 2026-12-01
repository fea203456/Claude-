import { useEffect, useRef } from 'react'
import { figurine } from '../lib/notation'
import type { ResolvedStep } from '../types'

interface Row {
  num: number
  white?: { step: ResolvedStep; index: number }
  black?: { step: ResolvedStep; index: number }
}

function toRows(steps: ResolvedStep[]): Row[] {
  const rows: Row[] = []
  steps.forEach((step, index) => {
    if (step.color === 'w' || rows.length === 0 || rows[rows.length - 1].num !== step.moveNumber) {
      rows.push({ num: step.moveNumber })
    }
    const row = rows[rows.length - 1]
    if (step.color === 'w') row.white = { step, index }
    else row.black = { step, index }
  })
  return rows
}

export function MoveList({
  steps,
  ply,
  visible = steps.length,
  onSelect,
}: {
  steps: ResolvedStep[]
  /** Сколько полуходов сделано (текущая позиция). */
  ply: number
  /** Сколько ходов показывать (в тренировке будущие ходы скрыты). */
  visible?: number
  onSelect?: (ply: number) => void
}) {
  const rows = toRows(steps)
  const activeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    // Прокручиваем только сам список ходов, а не всю страницу (иначе на телефоне доска уезжает).
    const el = activeRef.current
    const box = el?.closest<HTMLElement>('[data-scroll]')
    if (!el || !box || box.scrollHeight <= box.clientHeight) return
    const top = el.offsetTop - box.offsetTop
    if (top < box.scrollTop) box.scrollTop = top - 4
    else if (top + el.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = top + el.offsetHeight - box.clientHeight + 4
  }, [ply])

  const cell = (entry?: { step: ResolvedStep; index: number }) => {
    if (!entry) return <span className="px-2 py-1 text-white/25">…</span>
    const hidden = entry.index >= visible
    const active = entry.index + 1 === ply
    if (hidden) return <span className="px-2 py-1 text-white/20">···</span>
    return (
      <button
        ref={active ? activeRef : undefined}
        type="button"
        disabled={!onSelect}
        onClick={() => onSelect?.(entry.index + 1)}
        className={`w-full rounded px-2 py-1 text-left font-medium transition ${
          active ? 'bg-accent/25 text-accent-strong' : 'text-fg hover:bg-white/10 disabled:hover:bg-transparent'
        }`}
      >
        {figurine(entry.step.san)}
      </button>
    )
  }

  return (
    <div className="grid grid-cols-[2.5rem_1fr_1fr] gap-y-0.5 text-sm">
      {rows.map((r) => (
        <div key={`${r.num}-${r.white?.index ?? r.black?.index}`} className="contents">
          <span className="px-2 py-1 text-right tabular-nums text-white/35">{r.num}.</span>
          {cell(r.white)}
          {cell(r.black)}
        </div>
      ))}
    </div>
  )
}
