import { ArrowLeft, CheckCircle2, Flame, Search, Star, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ProgressBar } from '../components/Badges'
import { categoryById } from '../data'
import { encyclopediaEntries, type EncyclopediaEntry } from '../data/encyclopedia'
import { useProgress } from '../lib/progress'
import { href } from '../lib/router'

const PAGE = 120

const VOLUMES: { id: string; label: string; hint: string }[] = [
  { id: 'all', label: 'Все', hint: 'Все разделы ECO' },
  { id: 'A', label: 'A', hint: 'Фланговые дебюты: 1.c4, 1.Nf3, 1.f4, редкие ответы на 1.d4' },
  { id: 'B', label: 'B', hint: '1.e4 без 1...e5 и 1...e6: Сицилианская, Каро-Канн, Пирц, Алехин…' },
  { id: 'C', label: 'C', hint: '1.e4 e5 и Французская: открытые дебюты, Испанская, гамбиты' },
  { id: 'D', label: 'D', hint: '1.d4 d5: Ферзевый гамбит, Славянская, Грюнфельд' },
  { id: 'E', label: 'E', hint: 'Индийские защиты: Нимцович, староиндийская, новоиндийская, Каталонское' },
]

function normalize(s: string) {
  return s.toLowerCase().replace(/ё/g, 'е')
}

function movesText(moves: string[]) {
  return moves.map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}.${m}` : m)).join(' ')
}

const haystack = new Map(
  encyclopediaEntries.map((e) => [e.id, normalize(`${e.name} ${e.nameEn} ${e.eco} ${movesText(e.moves)} ${e.moves.join(' ')}`)]),
)

export function EncyclopediaPage() {
  const { studied, favorites, toggleFavorite } = useProgress()
  const [query, setQuery] = useState('')
  const [volume, setVolume] = useState('all')
  const [side, setSide] = useState<'all' | 'white' | 'black'>('all')
  const [gambitsOnly, setGambitsOnly] = useState(false)
  const [limit, setLimit] = useState(PAGE)
  const category = categoryById.encyclopedia

  const results = useMemo(() => {
    const words = normalize(query.trim()).split(/\s+/).filter(Boolean)
    return encyclopediaEntries.filter((e) => {
      if (volume !== 'all' && e.eco[0] !== volume) return false
      if (side !== 'all' && e.side !== side) return false
      if (gambitsOnly && !e.gambit) return false
      if (words.length) {
        const hay = haystack.get(e.id)!
        if (!words.every((w) => hay.includes(w))) return false
      }
      return true
    })
  }, [query, volume, side, gambitsOnly])

  // Сбрасываем «показать еще», когда меняются фильтры.
  const filterKey = `${query}|${volume}|${side}|${gambitsOnly}`
  const [prevKey, setPrevKey] = useState(filterKey)
  if (prevKey !== filterKey) {
    setPrevKey(filterKey)
    setLimit(PAGE)
  }

  const shown = results.slice(0, limit)
  const groups: { family: string; familyEn: string; items: EncyclopediaEntry[] }[] = []
  for (const e of shown) {
    const last = groups[groups.length - 1]
    if (last && last.familyEn === e.familyEn) last.items.push(e)
    else groups.push({ family: e.family, familyEn: e.familyEn, items: [e] })
  }

  const done = encyclopediaEntries.filter((e) => studied.has(e.id)).length
  const gambitCount = useMemo(() => encyclopediaEntries.filter((e) => e.gambit).length, [])
  const familyCount = useMemo(() => new Set(encyclopediaEntries.map((e) => e.familyEn)).size, [])

  const chip = (active: boolean) =>
    `rounded-md px-2.5 py-1.5 text-sm transition ${active ? 'bg-accent font-semibold text-black' : 'bg-panel-2 text-muted hover:text-fg'}`

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
      <a href={href({ name: 'home' })} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft size={15} /> Вся база
      </a>
      <header className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{category.title}</h1>
          <p className="mt-1 max-w-2xl text-muted">{category.description}</p>
          <p className="mt-2 text-sm text-white/40">
            {encyclopediaEntries.length} вариантов · {familyCount} семейств · {gambitCount} гамбитов
          </p>
        </div>
        <div className="w-full shrink-0 sm:w-56">
          <div className="mb-1.5 text-right text-sm text-muted">
            Изучено <span className="font-semibold text-fg">{done}</span> из {encyclopediaEntries.length}
          </div>
          <ProgressBar value={done} max={encyclopediaEntries.length} />
        </div>
      </header>

      <section className="mb-4 space-y-3 rounded-lg border border-line bg-panel p-3 sm:p-4">
        <label className="flex items-center gap-2 rounded-md border border-line bg-bg px-3 py-2 focus-within:border-accent/60">
          <Search size={18} className="shrink-0 text-muted" />
          <input
            id="encyclopedia-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Название, ECO или ходы: «Найдорф», «B90», «Marshall», «e4 c5 Nf3»…"
            className="w-full bg-transparent text-fg outline-none placeholder:text-white/30"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} className="text-muted hover:text-fg" aria-label="Очистить">
              <X size={16} />
            </button>
          )}
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs uppercase tracking-wider text-white/40">ECO</span>
          {VOLUMES.map((v) => (
            <button key={v.id} type="button" title={v.hint} className={chip(volume === v.id)} onClick={() => setVolume(v.id)}>
              {v.label}
            </button>
          ))}
          <span className="mx-1 hidden h-5 w-px bg-line sm:block" />
          <button type="button" className={chip(side === 'white')} onClick={() => setSide(side === 'white' ? 'all' : 'white')}>
            За белых
          </button>
          <button type="button" className={chip(side === 'black')} onClick={() => setSide(side === 'black' ? 'all' : 'black')}>
            За черных
          </button>
          <button type="button" className={`${chip(gambitsOnly)} inline-flex items-center gap-1.5`} onClick={() => setGambitsOnly(!gambitsOnly)}>
            <Flame size={14} /> Только гамбиты
          </button>
        </div>
        {volume !== 'all' && <p className="text-xs text-muted">{VOLUMES.find((v) => v.id === volume)?.hint}</p>}
      </section>

      <div className="mb-3 text-sm text-muted">Найдено: {results.length}</div>

      {groups.length ? (
        <div className="space-y-4">
          {groups.map((g, gi) => (
            <section key={`${g.familyEn}-${gi}`} className="overflow-hidden rounded-lg border border-line bg-panel">
              <h2 className="flex flex-wrap items-baseline gap-x-2 border-b border-line bg-panel-2 px-4 py-2.5">
                <span className="font-semibold">{g.family}</span>
                <span className="text-xs text-white/40">{g.familyEn}</span>
              </h2>
              <ul className="divide-y divide-line">
                {g.items.map((e) => (
                  <li key={e.id} className="flex items-start gap-3 px-4 py-2.5 transition hover:bg-white/5">
                    <span className="mt-0.5 w-9 shrink-0 font-mono text-xs text-accent tabular-nums">{e.eco}</span>
                    <a href={href({ name: 'lesson', id: e.id })} className="min-w-0 flex-1">
                      <span className="block text-sm font-medium leading-snug text-fg">
                        {e.name.includes(': ') ? e.name.split(': ').slice(1).join(': ') : e.name}
                        {e.gambit && <Flame size={12} className="ml-1.5 inline text-orange-400" />}
                      </span>
                      <span className="block truncate text-xs text-white/40">{e.nameEn}</span>
                      <span className="mt-0.5 block truncate font-mono text-xs text-muted">{movesText(e.moves)}</span>
                    </a>
                    <span className="flex shrink-0 items-center gap-1">
                      {studied.has(e.id) && <CheckCircle2 size={16} className="text-accent" />}
                      <button
                        type="button"
                        onClick={() => toggleFavorite(e.id)}
                        aria-label={favorites.has(e.id) ? 'Убрать из избранного' : 'В избранное'}
                        className={`rounded p-1 hover:bg-white/10 ${favorites.has(e.id) ? 'text-amber-400' : 'text-white/25'}`}
                      >
                        <Star size={16} fill={favorites.has(e.id) ? 'currentColor' : 'none'} />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {results.length > limit && (
            <button
              type="button"
              onClick={() => setLimit((l) => l + PAGE)}
              className="w-full rounded-lg border border-line bg-panel py-3 text-sm font-semibold text-muted hover:text-fg"
            >
              Показать еще ({results.length - limit})
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-line p-10 text-center text-muted">
          Ничего не найдено. Попробуйте другой запрос или сбросьте фильтры.
        </div>
      )}
    </div>
  )
}
