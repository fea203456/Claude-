import { CheckCircle2, Search, Star, X } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { ProgressBar, TagChip } from '../components/Badges'
import { categoryIcon } from '../components/icons'
import { LessonCard } from '../components/LessonCard'
import { allLessons as lessons, categories, categoryById, lessonsByCategory } from '../data'
import { difficultyLabel } from '../lib/labels'
import { useProgress } from '../lib/progress'
import { href } from '../lib/router'
import type { CategoryId, Difficulty, Side, Tag } from '../types'

type StatusFilter = 'all' | 'favorites' | 'studied' | 'unstudied'

const PAGE = 60

const allTags = [...new Set(lessons.flatMap((l) => l.tags))].sort((a, b) => a.localeCompare(b, 'ru')) as Tag[]

function normalize(s: string) {
  return s.toLowerCase().replace(/ё/g, 'е')
}

const selectCls =
  'rounded-md border border-line bg-panel-2 px-2.5 py-1.5 text-sm text-fg outline-none focus:border-accent/60'

export function HomePage() {
  const { favorites, studied } = useProgress()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryId | 'all'>('all')
  const [side, setSide] = useState<Side | 'all'>('all')
  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all')
  const [tags, setTags] = useState<Tag[]>([])
  const [status, setStatus] = useState<StatusFilter>('all')
  const [limit, setLimit] = useState(PAGE)
  const filterKey = `${query}|${category}|${side}|${difficulty}|${tags.join(',')}|${status}`
  const [prevKey, setPrevKey] = useState(filterKey)
  if (prevKey !== filterKey) {
    setPrevKey(filterKey)
    setLimit(PAGE)
  }

  const results = useMemo(() => {
    const q = normalize(query.trim())
    return lessons.filter((l) => {
      if (category !== 'all' && l.category !== category) return false
      if (side !== 'all' && l.side !== side) return false
      if (difficulty !== 'all' && l.difficulty !== difficulty) return false
      if (tags.length && !tags.every((t) => l.tags.includes(t))) return false
      if (status === 'favorites' && !favorites.has(l.id)) return false
      if (status === 'studied' && !studied.has(l.id)) return false
      if (status === 'unstudied' && studied.has(l.id)) return false
      if (q) {
        const hay = normalize(
          [l.title, l.nameEn ?? '', l.eco ?? '', l.summary, categoryById[l.category].title, ...l.tags, ...l.lines.map((x) => x.name)].join(' '),
        )
        if (!q.split(/\s+/).every((w) => hay.includes(w))) return false
      }
      return true
    })
  }, [query, category, side, difficulty, tags, status, favorites, studied])

  const filtersActive =
    query || category !== 'all' || side !== 'all' || difficulty !== 'all' || tags.length || status !== 'all'
  const reset = () => {
    setQuery('')
    setCategory('all')
    setSide('all')
    setDifficulty('all')
    setTags([])
    setStatus('all')
  }
  const studiedTotal = lessons.filter((l) => studied.has(l.id)).length

  const statusBtn = (value: StatusFilter, label: ReactNode) => (
    <button
      type="button"
      onClick={() => setStatus(status === value ? 'all' : value)}
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm transition ${
        status === value ? 'bg-accent text-black font-semibold' : 'bg-panel-2 text-muted hover:text-fg'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Личная шахматная база знаний</h1>
        <p className="mt-1 text-muted">
          Выберите раздел, откройте дебют или прием, изучите его с комментариями и отработайте ходы в тренажере.
        </p>
      </header>

      <section className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((c) => {
          const Icon = categoryIcon[c.id]
          const items = lessonsByCategory(c.id)
          const done = items.filter((l) => studied.has(l.id)).length
          return (
            <a
              key={c.id}
              href={href({ name: 'category', id: c.id })}
              className="group rounded-lg border border-line bg-panel p-3 transition hover:border-accent/50"
            >
              <div className="mb-2 flex items-center gap-2">
                <Icon size={18} className="text-accent" />
                <span className="truncate text-sm font-semibold group-hover:text-accent-strong">{c.title}</span>
              </div>
              <ProgressBar value={done} max={items.length} />
              <div className="mt-1.5 text-xs text-muted">
                Изучено {done} из {items.length}
              </div>
            </a>
          )
        })}
        <div className="rounded-lg border border-dashed border-line p-3">
          <div className="mb-2 text-sm font-semibold">Всего</div>
          <ProgressBar value={studiedTotal} max={lessons.length} />
          <div className="mt-1.5 text-xs text-muted">
            Изучено {studiedTotal} из {lessons.length}
          </div>
        </div>
      </section>

      <section className="mb-5 space-y-3 rounded-lg border border-line bg-panel p-3 sm:p-4">
        <label className="flex items-center gap-2 rounded-md border border-line bg-bg px-3 py-2 focus-within:border-accent/60">
          <Search size={18} className="shrink-0 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск: «сицилианская», «мат», «C50», «вилка»…"
            className="w-full bg-transparent text-fg outline-none placeholder:text-white/30"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} className="text-muted hover:text-fg" aria-label="Очистить">
              <X size={16} />
            </button>
          )}
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <select className={selectCls} value={category} onChange={(e) => setCategory(e.target.value as CategoryId | 'all')}>
            <option value="all">Все разделы</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <select className={selectCls} value={side} onChange={(e) => setSide(e.target.value as Side | 'all')}>
            <option value="all">Любой цвет</option>
            <option value="white">За белых</option>
            <option value="black">За черных</option>
          </select>
          <select className={selectCls} value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty | 'all')}>
            <option value="all">Любая сложность</option>
            {(Object.keys(difficultyLabel) as Difficulty[]).map((d) => (
              <option key={d} value={d}>
                {difficultyLabel[d]}
              </option>
            ))}
          </select>
          <span className="mx-1 hidden h-5 w-px bg-line sm:block" />
          {statusBtn('favorites', <><Star size={14} /> Избранное</>)}
          {statusBtn('studied', <><CheckCircle2 size={14} /> Изучено</>)}
          {statusBtn('unstudied', 'Не изучено')}
          {filtersActive ? (
            <button type="button" onClick={reset} className="ml-auto text-sm text-muted underline-offset-2 hover:text-fg hover:underline">
              Сбросить
            </button>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {allTags.map((t) => (
            <TagChip
              key={t}
              tag={t}
              active={tags.includes(t)}
              onClick={() => setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]))}
            />
          ))}
        </div>
      </section>

      <div className="mb-3 text-sm text-muted">Найдено: {results.length}</div>
      {results.length ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {results.slice(0, limit).map((l) => (
            <LessonCard key={l.id} lesson={l} />
          ))}
        </div>
      ) : null}
      {results.length > limit ? (
        <button
          type="button"
          onClick={() => setLimit((n) => n + PAGE)}
          className="mt-3 w-full rounded-lg border border-line bg-panel py-3 text-sm font-semibold text-muted hover:text-fg"
        >
          Показать еще ({results.length - limit})
        </button>
      ) : null}
      {results.length ? null : (
        <div className="rounded-lg border border-dashed border-line p-10 text-center text-muted">
          Ничего не найдено. Попробуйте изменить запрос или сбросить фильтры.
        </div>
      )}
    </div>
  )
}
