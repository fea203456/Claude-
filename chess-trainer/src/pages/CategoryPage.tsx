import { ArrowLeft } from 'lucide-react'
import { ProgressBar } from '../components/Badges'
import { categoryIcon } from '../components/icons'
import { LessonCard } from '../components/LessonCard'
import { EncyclopediaPage } from './EncyclopediaPage'
import { categoryById, lessonsByCategory } from '../data'
import { useProgress } from '../lib/progress'
import { href } from '../lib/router'
import type { CategoryId, Difficulty } from '../types'

const order: Record<Difficulty, number> = { beginner: 0, intermediate: 1, advanced: 2 }

export function CategoryPage({ id }: { id: string }) {
  const { studied } = useProgress()
  if (id === 'encyclopedia') return <EncyclopediaPage />
  const category = categoryById[id as CategoryId]
  if (!category) {
    return (
      <div className="p-10 text-center text-muted">
        Раздел не найден. <a className="text-accent hover:underline" href={href({ name: 'home' })}>На главную</a>
      </div>
    )
  }
  const items = [...lessonsByCategory(category.id)].sort((a, b) => order[a.difficulty] - order[b.difficulty])
  const done = items.filter((l) => studied.has(l.id)).length
  const Icon = categoryIcon[category.id]

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
      <a href={href({ name: 'home' })} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft size={15} /> Вся база
      </a>
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-bold tracking-tight sm:text-3xl">
            <Icon className="text-accent" size={28} />
            {category.title}
          </h1>
          <p className="mt-1 max-w-2xl text-muted">{category.description}</p>
        </div>
        <div className="w-full shrink-0 sm:w-56">
          <div className="mb-1.5 text-right text-sm text-muted">
            Изучено <span className="font-semibold text-fg">{done}</span> из {items.length}
          </div>
          <ProgressBar value={done} max={items.length} />
        </div>
      </header>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((l) => (
          <LessonCard key={l.id} lesson={l} showCategory={false} />
        ))}
      </div>
    </div>
  )
}
