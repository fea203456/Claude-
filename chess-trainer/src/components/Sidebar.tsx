import { Grid3x3, Search, Star, X } from 'lucide-react'
import { categories, lessonsByCategory } from '../data'
import { useProgress } from '../lib/progress'
import { href, type Route } from '../lib/router'
import { categoryIcon } from './icons'

export function Sidebar({ route, onNavigate }: { route: Route; onNavigate?: () => void }) {
  const { studied, favorites } = useProgress()
  const activeCategory =
    route.name === 'category' ? route.id : null

  const item = (active: boolean) =>
    `flex items-center gap-3 rounded-md px-3 py-2 text-sm transition ${
      active ? 'bg-white/10 text-fg' : 'text-muted hover:bg-white/5 hover:text-fg'
    }`

  return (
    <nav className="flex h-full flex-col gap-1 p-3" onClick={onNavigate}>
      <a href={href({ name: 'home' })} className="mb-4 flex items-center gap-2.5 px-2 py-1">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent/15 text-xl text-accent">♞</span>
        <span className="leading-tight">
          <span className="block font-bold tracking-tight">Шахматная база</span>
          <span className="block text-xs text-muted">справочник и тренажер</span>
        </span>
      </a>

      <a href={href({ name: 'home' })} className={item(route.name === 'home')}>
        <Search size={17} />
        Поиск по базе
        {favorites.size > 0 && (
          <span className="ml-auto flex items-center gap-1 text-xs text-amber-400">
            <Star size={12} fill="currentColor" />
            {favorites.size}
          </span>
        )}
      </a>
      <a href={href({ name: 'sandbox' })} className={item(route.name === 'sandbox')}>
        <Grid3x3 size={17} />
        Свободная доска
      </a>

      <div className="mt-4 mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-white/35">Разделы</div>
      {categories.map((c) => {
        const Icon = categoryIcon[c.id]
        const items = lessonsByCategory(c.id)
        const done = items.filter((l) => studied.has(l.id)).length
        return (
          <a key={c.id} href={href({ name: 'category', id: c.id })} className={item(activeCategory === c.id)}>
            <Icon size={17} className="shrink-0" />
            <span className="truncate">{c.title}</span>
            <span
              className={`ml-auto shrink-0 tabular-nums text-xs ${done === items.length && done > 0 ? 'text-accent' : 'text-white/35'}`}
              title={`Изучено ${done} из ${items.length}`}
            >
              {done}/{items.length}
            </span>
          </a>
        )
      })}

      <div className="mt-auto px-3 pt-6 text-[11px] leading-relaxed text-white/30">
        Прогресс и избранное хранятся в этом браузере.
      </div>
    </nav>
  )
}

export function MobileDrawer({ open, onClose, route }: { open: boolean; onClose: () => void; route: Route }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] overflow-y-auto border-r border-line bg-panel">
        <button type="button" onClick={onClose} className="absolute top-3 right-3 rounded p-1.5 text-muted hover:bg-white/10" aria-label="Закрыть меню">
          <X size={18} />
        </button>
        <Sidebar route={route} onNavigate={onClose} />
      </div>
    </div>
  )
}
