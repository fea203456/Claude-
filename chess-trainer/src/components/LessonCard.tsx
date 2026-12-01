import { CheckCircle2, Circle, Star } from 'lucide-react'
import { categoryById } from '../data'
import { useProgress } from '../lib/progress'
import { href } from '../lib/router'
import type { Lesson } from '../types'
import { DifficultyBadge, SideBadge, TagChip } from './Badges'
import { categoryIcon } from './icons'

export function LessonCard({ lesson, showCategory = true }: { lesson: Lesson; showCategory?: boolean }) {
  const { favorites, studied, toggleFavorite, toggleStudied } = useProgress()
  const fav = favorites.has(lesson.id)
  const done = studied.has(lesson.id)
  const Icon = categoryIcon[lesson.category]
  const lines = lesson.lines.length

  return (
    <div className="group relative flex flex-col rounded-lg border border-line bg-panel p-4 transition hover:border-accent/50 hover:bg-panel-2">
      <a href={href({ name: 'lesson', id: lesson.id })} className="absolute inset-0 z-0 rounded-lg" aria-label={lesson.title} />
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="min-w-0">
          {showCategory && (
            <div className="mb-1 flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-muted">
              <Icon size={12} />
              {categoryById[lesson.category].short}
              {lesson.eco && <span className="text-white/30">· {lesson.eco}</span>}
            </div>
          )}
          {!showCategory && lesson.eco && <div className="mb-1 text-[11px] uppercase tracking-wide text-muted">{lesson.eco}</div>}
          <h3 className="font-semibold leading-snug text-fg group-hover:text-accent-strong">{lesson.title}</h3>
        </div>
        <div className="relative z-10 flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            title={done ? 'Изучено' : 'Отметить как изученное'}
            onClick={() => toggleStudied(lesson.id)}
            className={`rounded p-1 transition hover:bg-white/10 ${done ? 'text-accent' : 'text-white/25 hover:text-white/60'}`}
          >
            {done ? <CheckCircle2 size={18} /> : <Circle size={18} />}
          </button>
          <button
            type="button"
            title={fav ? 'Убрать из избранного' : 'В избранное'}
            onClick={() => toggleFavorite(lesson.id)}
            className={`rounded p-1 transition hover:bg-white/10 ${fav ? 'text-amber-400' : 'text-white/25 hover:text-white/60'}`}
          >
            <Star size={18} fill={fav ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>
      <p className="mb-3 line-clamp-3 text-sm leading-relaxed text-muted">{lesson.summary}</p>
      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2">
        <DifficultyBadge value={lesson.difficulty} />
        <SideBadge value={lesson.side} />
        <span className="text-xs text-muted">
          {lines} {lines === 1 ? 'вариант' : lines < 5 ? 'варианта' : 'вариантов'}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {lesson.tags.slice(0, 4).map((t) => (
          <TagChip key={t} tag={t} />
        ))}
      </div>
    </div>
  )
}
