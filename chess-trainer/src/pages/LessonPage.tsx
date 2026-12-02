import { Chess } from 'chess.js'
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  Circle,
  ExternalLink,
  Lightbulb,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Star,
  Target,
  ThumbsDown,
  ThumbsUp,
  Trophy,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { DifficultyBadge, SideBadge, TagChip } from '../components/Badges'
import { Board } from '../components/Board'
import { categoryIcon } from '../components/icons'
import { MoveList } from '../components/MoveList'
import { figurine } from '../lib/notation'
import { categoryById, lessonById } from '../data'
import { childrenOf, encyclopediaById, parentOf } from '../data/encyclopedia'
import { resolveLine } from '../lib/lines'
import { useProgress } from '../lib/progress'
import { href, navigate, openSandbox } from '../lib/router'
import type { Lesson, ResolvedLine, ResolvedStep } from '../types'

type Mode = 'study' | 'drill'

export function LessonPage({ id, lineId }: { id: string; lineId?: string }) {
  const lesson = lessonById[id]
  const line = lesson?.lines.find((l) => l.id === lineId) ?? lesson?.lines[0]
  const resolved = useMemo(() => (lesson && line ? resolveLine(lesson, line) : null), [lesson, line])
  const [mode, setMode] = useState<Mode>('study')

  if (!lesson || !resolved) {
    return (
      <div className="p-10 text-center text-muted">
        Материал не найден. <a className="text-accent hover:underline" href={href({ name: 'home' })}>На главную</a>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:py-6">
      <LessonHeader lesson={lesson} />
      <Workspace key={`${lesson.id}/${resolved.line.id}`} resolved={resolved} mode={mode} setMode={setMode} />
      <LessonInfo lesson={lesson} />
    </div>
  )
}

function LessonHeader({ lesson }: { lesson: Lesson }) {
  const { favorites, studied, toggleFavorite, toggleStudied } = useProgress()
  const fav = favorites.has(lesson.id)
  const done = studied.has(lesson.id)
  const category = categoryById[lesson.category]
  const Icon = categoryIcon[lesson.category]
  return (
    <header className="mb-4">
      <a
        href={href({ name: 'category', id: category.id })}
        className="mb-2 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"
      >
        <ArrowLeft size={15} />
        <Icon size={14} />
        {category.title}
      </a>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {lesson.title}
            {lesson.eco && <span className="ml-3 align-middle text-base font-medium text-muted">{lesson.eco}</span>}
          </h1>
          {lesson.nameEn && <div className="mt-1 text-sm text-white/40">{lesson.nameEn}</div>}
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
            <DifficultyBadge value={lesson.difficulty} />
            <SideBadge value={lesson.side} />
            {lesson.tags.map((t) => (
              <TagChip key={t} tag={t} />
            ))}
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => toggleFavorite(lesson.id)}
            className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition ${
              fav ? 'border-amber-400/40 bg-amber-400/10 text-amber-300' : 'border-line bg-panel text-muted hover:text-fg'
            }`}
          >
            <Star size={16} fill={fav ? 'currentColor' : 'none'} />
            {fav ? 'В избранном' : 'В избранное'}
          </button>
          <button
            type="button"
            onClick={() => toggleStudied(lesson.id)}
            className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition ${
              done ? 'border-accent/40 bg-accent/10 text-accent-strong' : 'border-line bg-panel text-muted hover:text-fg'
            }`}
          >
            {done ? <CheckCircle2 size={16} /> : <Circle size={16} />}
            {done ? 'Изучено' : 'Отметить изученным'}
          </button>
        </div>
      </div>
    </header>
  )
}

function fenAt(r: ResolvedLine, ply: number) {
  return ply === 0 ? r.startFen : r.steps[ply - 1].fenAfter
}

function stepLabel(step: ResolvedStep) {
  return `${step.moveNumber}${step.color === 'w' ? '.' : '...'} ${figurine(step.san)}`
}

function Workspace({ resolved, mode, setMode }: { resolved: ResolvedLine; mode: Mode; setMode: (m: Mode) => void }) {
  const [orientation, setOrientation] = useState<'white' | 'black'>(resolved.side)
  const [drillSide, setDrillSide] = useState<'white' | 'black'>(resolved.side)
  const chooseSide = (s: 'white' | 'black') => {
    setDrillSide(s)
    setOrientation(s)
  }
  const sidePicker = (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-white/35">Играть за</span>
      {(['white', 'black'] as const).map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => chooseSide(s)}
          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 transition ${
            drillSide === s ? 'bg-white/15 text-fg ring-1 ring-white/20' : 'bg-white/5 text-muted hover:text-fg'
          }`}
        >
          <span className={`h-3 w-3 rounded-full ring-1 ${s === 'white' ? 'bg-[#f0f0f0] ring-white/40' : 'bg-[#1a1a1a] ring-white/30'}`} />
          {s === 'white' ? 'белых' : 'черных'}
        </button>
      ))}
    </div>
  )
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
      {mode === 'study' ? (
        <StudyMode resolved={resolved} orientation={orientation} onFlip={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))}>
          <PanelTop resolved={resolved} mode={mode} setMode={setMode} />
        </StudyMode>
      ) : (
        <DrillMode
          key={drillSide}
          resolved={{ ...resolved, side: drillSide }}
          orientation={orientation}
          onFlip={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))}
        >
          <PanelTop resolved={resolved} mode={mode} setMode={setMode} />
          {sidePicker}
        </DrillMode>
      )}
    </div>
  )
}

function PanelTop({ resolved, mode, setMode }: { resolved: ResolvedLine; mode: Mode; setMode: (m: Mode) => void }) {
  const { lesson, line } = resolved
  const tab = (m: Mode, icon: ReactNode, label: string) => (
    <button
      type="button"
      onClick={() => setMode(m)}
      className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition ${
        mode === m ? 'bg-accent text-black shadow' : 'text-muted hover:text-fg'
      }`}
    >
      {icon}
      {label}
    </button>
  )
  return (
    <div className="space-y-3">
      <div className="flex gap-1 rounded-lg bg-bg p-1">
        {tab('study', <BookOpen size={16} />, 'Изучение')}
        {tab('drill', <Target size={16} />, 'Тренировка')}
      </div>
      {lesson.lines.length > 1 && (
        <div>
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/35">Вариант</div>
          <div className="flex flex-wrap gap-1.5">
            {lesson.lines.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => navigate({ name: 'lesson', id: lesson.id, line: l.id }, true)}
                className={`rounded-md px-2.5 py-1 text-left text-xs transition ${
                  l.id === line.id ? 'bg-white/15 text-fg ring-1 ring-white/20' : 'bg-white/5 text-muted hover:text-fg'
                }`}
              >
                {l.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function BoardColumn({ children }: { children: ReactNode }) {
  // На телефоне доска «прилипает» под шапкой и всегда видна, пока листаешь комментарии.
  return (
    <div className="mobile-sticky-board z-30 -mx-4 min-w-0 bg-bg px-4 pt-2 pb-2 shadow-[0_8px_12px_-8px_rgba(0,0,0,0.6)] sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:bg-transparent lg:p-0 lg:shadow-none">
      <div className="mx-auto w-full max-w-[min(100%,46svh)] lg:mx-0 lg:max-w-[min(100%,calc(100vh-150px))]">{children}</div>
    </div>
  )
}

function IconButton({
  onClick,
  title,
  disabled,
  children,
  active,
}: {
  onClick: () => void
  title: string
  disabled?: boolean
  children: ReactNode
  active?: boolean
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      disabled={disabled}
      className={`grid h-10 flex-1 place-items-center rounded-md transition disabled:opacity-30 ${
        active ? 'bg-accent text-black' : 'bg-panel-2 text-fg hover:bg-white/15'
      }`}
    >
      {children}
    </button>
  )
}

/* ------------------------------ Изучение ------------------------------ */

function StudyMode({
  resolved,
  orientation,
  onFlip,
  children,
}: {
  resolved: ResolvedLine
  orientation: 'white' | 'black'
  onFlip: () => void
  children: ReactNode
}) {
  const { steps } = resolved
  const [ply, setPly] = useState(0)
  const [playing, setPlaying] = useState(false)
  const n = steps.length

  const go = useCallback((p: number) => setPly(Math.max(0, Math.min(n, p))), [n])

  // Автопроигрывание останавливается само, когда ходы закончились.
  const isPlaying = playing && ply < n
  useEffect(() => {
    if (!isPlaying) return
    const t = setTimeout(() => setPly((p) => p + 1), 1400)
    return () => clearTimeout(t)
  }, [isPlaying, ply])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'ArrowRight') setPly((p) => Math.min(n, p + 1))
      else if (e.key === 'ArrowLeft') setPly((p) => Math.max(0, p - 1))
      else if (e.key === 'Home') setPly(0)
      else if (e.key === 'End') setPly(n)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [n])

  const step = ply > 0 ? steps[ply - 1] : null
  const fen = fenAt(resolved, ply)
  const status = useMemo(() => gameStatus(fen), [fen])

  return (
    <>
      <BoardColumn>
        <Board
          id="study-board"
          fen={fen}
          orientation={orientation}
          lastMove={step}
          arrows={step ? step.arrows : resolved.introArrows}
        />
        <div className="mt-3 flex gap-1.5">
          <IconButton title="В начало (Home)" onClick={() => go(0)} disabled={ply === 0}>
            <ChevronFirst size={20} />
          </IconButton>
          <IconButton title="Назад (←)" onClick={() => go(ply - 1)} disabled={ply === 0}>
            <ChevronLeft size={20} />
          </IconButton>
          <IconButton
            title={isPlaying ? 'Пауза' : 'Автопроигрывание'}
            onClick={() => {
              if (isPlaying) {
                setPlaying(false)
                return
              }
              if (ply >= n) setPly(0)
              setPlaying(true)
            }}
            active={isPlaying}
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </IconButton>
          <IconButton title="Вперед (→)" onClick={() => go(ply + 1)} disabled={ply === n}>
            <ChevronRight size={20} />
          </IconButton>
          <IconButton title="В конец (End)" onClick={() => go(n)} disabled={ply === n}>
            <ChevronLast size={20} />
          </IconButton>
          <IconButton title="Перевернуть доску" onClick={onFlip}>
            <RefreshCw size={17} />
          </IconButton>
        </div>
      </BoardColumn>

      <aside className="flex min-w-0 flex-col gap-3 rounded-lg border border-line bg-panel p-3 lg:max-h-[calc(100vh-150px)]">
        {children}
        <div className="order-first rounded-md border border-line bg-bg/60 p-3 lg:order-none">
          <div className="mb-1 flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider text-white/40">
            <span className={step ? 'text-sm normal-case tracking-normal text-fg/80' : ''}>{step ? stepLabel(step) : 'Стартовая позиция'}</span>
            <span className="normal-case tracking-normal">
              {ply} / {n}
            </span>
          </div>
          <p className="min-h-[3.5rem] text-[15px] leading-relaxed text-fg">{step ? step.comment : resolved.intro}</p>
          {status && <p className="mt-2 text-sm font-semibold text-accent-strong">{status}</p>}
        </div>
        <div data-scroll className="max-h-64 min-h-[8rem] flex-1 overflow-y-auto rounded-md bg-bg/40 p-1.5 lg:max-h-none">
          <button
            type="button"
            onClick={() => go(0)}
            className={`mb-1 w-full rounded px-2 py-1 text-left text-xs ${ply === 0 ? 'bg-accent/25 text-accent-strong' : 'text-muted hover:bg-white/10'}`}
          >
            Начало
          </button>
          <MoveList steps={steps} ply={ply} onSelect={go} />
        </div>
        <button
          type="button"
          onClick={() => openSandbox(fen)}
          className="inline-flex items-center justify-center gap-1.5 rounded-md bg-panel-2 px-3 py-2 text-sm text-muted transition hover:text-fg"
        >
          <ExternalLink size={14} /> Анализировать позицию на свободной доске
        </button>
      </aside>
    </>
  )
}

function gameStatus(fen: string): string | null {
  const c = new Chess(fen)
  if (c.isCheckmate()) return 'Мат!'
  if (c.isStalemate()) return 'Пат — ничья.'
  if (c.isCheck()) return 'Шах.'
  return null
}

/* ------------------------------ Тренировка ------------------------------ */

interface Feedback {
  kind: 'info' | 'ok' | 'error' | 'done'
  text: string
  /** Комментарий к ответному ходу соперника. */
  reply?: string
}

function DrillMode({
  resolved,
  orientation,
  onFlip,
  children,
}: {
  resolved: ResolvedLine
  orientation: 'white' | 'black'
  onFlip: () => void
  children: ReactNode
}) {
  const { steps, lesson, line } = resolved
  const { studied, setStudied } = useProgress()
  const userColor = resolved.side === 'white' ? 'w' : 'b'
  const n = steps.length
  const userMoves = steps.filter((s) => s.color === userColor).length

  const [ply, setPly] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [hints, setHints] = useState(0)
  const [hintLevel, setHintLevel] = useState(0)
  const [feedback, setFeedback] = useState<Feedback>({
    kind: 'info',
    text: `Вы играете за ${userColor === 'w' ? 'белых' : 'черных'}. Сделайте правильный ход — соперник ответит автоматически.`,
  })
  const [errorSquare, setErrorSquare] = useState<string | null>(null)

  const done = ply >= n
  const expected = done ? null : steps[ply]
  const userTurn = !!expected && expected.color === userColor

  // Автоматический ход соперника.
  useEffect(() => {
    if (!expected || expected.color === userColor) return
    const t = setTimeout(() => {
      setPly((p) => p + 1)
      const reply = `${stepLabel(expected)} — ${expected.comment}`
      setFeedback((f) => (f.kind === 'ok' ? { ...f, reply } : { kind: 'info', text: `Соперник: ${reply}` }))
    }, 550)
    return () => clearTimeout(t)
  }, [expected, userColor])

  useEffect(() => {
    if (!errorSquare) return
    const t = setTimeout(() => setErrorSquare(null), 700)
    return () => clearTimeout(t)
  }, [errorSquare])


  const restart = () => {
    setPly(0)
    setMistakes(0)
    setHints(0)
    setHintLevel(0)
    setErrorSquare(null)
    setFeedback({ kind: 'info', text: 'Начинаем заново. Ваш ход!' })
  }

  const onMove = (from: string, to: string): boolean => {
    if (!expected || !userTurn) return false
    if (from === expected.from && to === expected.to) {
      setPly(ply + 1)
      setHintLevel(0)
      setFeedback({ kind: 'ok', text: `Верно: ${stepLabel(expected)}. ${expected.comment}` })
      return true
    }
    let legal = false
    try {
      new Chess(fenAt(resolved, ply)).move({ from, to, promotion: 'q' })
      legal = true
    } catch {
      legal = false
    }
    if (legal) {
      setMistakes((m) => m + 1)
      setErrorSquare(to)
      setFeedback({
        kind: 'error',
        text: 'Этот ход возможен, но в изучаемом варианте играют иначе. Подумайте еще или возьмите подсказку.',
      })
    }
    return false
  }

  const hint = () => {
    if (!expected || !userTurn) return
    setHintLevel((h) => Math.min(3, h + 1))
    if (hintLevel === 0) setHints((h) => h + 1)
  }

  const fen = fenAt(resolved, ply)
  const last = ply > 0 ? steps[ply - 1] : null
  const shown: Feedback =
    done && last
      ? {
          kind: 'done',
          text:
            mistakes === 0 && hints === 0
              ? 'Безупречно! Вариант пройден без ошибок и подсказок.'
              : `Вариант пройден. Ошибок: ${mistakes}, подсказок: ${hints}.`,
          reply: `${stepLabel(last)} — ${last.comment}`,
        }
      : feedback
  const hintArrows = expected && hintLevel >= 2 ? [`${expected.from}${expected.to}:b`] : []
  const isStudied = studied.has(lesson.id)
  const nextLine = lesson.lines[lesson.lines.findIndex((l) => l.id === line.id) + 1]
  const userDone = steps.slice(0, ply).filter((s) => s.color === userColor).length

  const fbStyle: Record<Feedback['kind'], string> = {
    info: 'border-line bg-bg/60 text-fg',
    ok: 'border-accent/40 bg-accent/10 text-fg',
    error: 'border-danger/50 bg-danger/10 text-fg',
    done: 'border-accent/60 bg-accent/15 text-fg',
  }

  return (
    <>
      <BoardColumn>
        <Board
          id="drill-board"
          fen={fen}
          orientation={orientation}
          lastMove={last}
          arrows={hintArrows}
          hintSquares={expected && hintLevel >= 1 ? [expected.from] : []}
          errorSquare={errorSquare}
          movable={userTurn ? userColor : null}
          onMove={onMove}
        />
        <div className="mt-3 flex gap-1.5">
          <IconButton title="Начать заново" onClick={restart}>
            <RotateCcw size={18} />
          </IconButton>
          <IconButton title="Перевернуть доску" onClick={onFlip}>
            <RefreshCw size={17} />
          </IconButton>
        </div>
      </BoardColumn>

      <aside className="flex min-w-0 flex-col gap-3 rounded-lg border border-line bg-panel p-3 lg:max-h-[calc(100vh-150px)]">
        {children}

        <div className="grid grid-cols-3 gap-2 text-center">
          <Stat label="Ходы" value={`${userDone}/${userMoves}`} />
          <Stat label="Ошибки" value={mistakes} tone={mistakes ? 'bad' : undefined} />
          <Stat label="Подсказки" value={hints} />
        </div>

        <div className={`order-first rounded-md border p-3 lg:order-none ${fbStyle[shown.kind]}`}>
          <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
            {shown.kind === 'ok' && <><ThumbsUp size={14} className="text-accent" /> <span className="text-accent">Правильно</span></>}
            {shown.kind === 'error' && <><ThumbsDown size={14} className="text-danger" /> <span className="text-danger">Не тот ход</span></>}
            {shown.kind === 'done' && <><Trophy size={14} className="text-accent" /> <span className="text-accent">Готово</span></>}
            {shown.kind === 'info' && (
              <span className="text-white/40">{userTurn ? 'Ваш ход' : done ? '' : 'Ход соперника…'}</span>
            )}
          </div>
          <p className="text-[15px] leading-relaxed">{shown.text}</p>
          {shown.reply && <p className="mt-2 border-t border-white/10 pt-2 text-sm leading-relaxed text-muted">{shown.reply}</p>}
          {expected && userTurn && hintLevel >= 3 && (
            <p className="mt-2 text-sm text-sky-300">Нужный ход: {stepLabel(expected)}</p>
          )}
        </div>

        {!done ? (
          <button
            type="button"
            onClick={hint}
            disabled={!userTurn || hintLevel >= 3}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-sky-500/15 px-3 py-2 text-sm font-semibold text-sky-300 ring-1 ring-sky-500/30 transition hover:bg-sky-500/25 disabled:opacity-40"
          >
            <Lightbulb size={16} />
            {hintLevel === 0 ? 'Подсказка' : hintLevel === 1 ? 'Показать ход стрелкой' : hintLevel === 2 ? 'Назвать ход' : 'Подсказка показана'}
          </button>
        ) : (
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={restart}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-panel-2 px-3 py-2 text-sm font-semibold hover:bg-white/15"
            >
              <RotateCcw size={16} /> Пройти еще раз
            </button>
            {!isStudied && (
              <button
                type="button"
                onClick={() => setStudied(lesson.id, true)}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-accent px-3 py-2 text-sm font-semibold text-black hover:bg-accent-strong"
              >
                <CheckCircle2 size={16} /> Отметить материал изученным
              </button>
            )}
            {nextLine && (
              <button
                type="button"
                onClick={() => navigate({ name: 'lesson', id: lesson.id, line: nextLine.id }, true)}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-panel-2 px-3 py-2 text-sm hover:bg-white/15"
              >
                Следующий вариант: {nextLine.name} <ChevronRight size={16} />
              </button>
            )}
          </div>
        )}

        <div data-scroll className="max-h-64 min-h-[6rem] flex-1 overflow-y-auto rounded-md bg-bg/40 p-1.5 lg:max-h-none">
          <MoveList steps={steps} ply={ply} visible={ply} />
        </div>
      </aside>
    </>
  )
}

function Stat({ label, value, tone }: { label: string; value: ReactNode; tone?: 'bad' }) {
  return (
    <div className="rounded-md bg-bg/60 px-2 py-1.5">
      <div className={`text-lg font-bold tabular-nums ${tone === 'bad' ? 'text-danger' : 'text-fg'}`}>{value}</div>
      <div className="text-[11px] uppercase tracking-wider text-white/40">{label}</div>
    </div>
  )
}

/* ------------------------------ Описание ------------------------------ */

function EncyclopediaLinks({ lesson }: { lesson: Lesson }) {
  const entry = encyclopediaById[lesson.id]
  if (!entry) return null
  const parent = parentOf(entry)
  const children = childrenOf(entry)
  const short = (name: string) => (name.includes(': ') ? name.split(': ').slice(1).join(': ') : name)
  const lastMoves = (moves: string[], from: number) =>
    moves
      .slice(from)
      .map((m, i) => {
        const ply = from + i
        return ply % 2 === 0 ? `${ply / 2 + 1}.${m}` : i === 0 ? `${Math.floor(ply / 2) + 1}...${m}` : m
      })
      .join(' ')
  return (
    <section className="mt-6 grid gap-3 md:grid-cols-[1fr_2fr]">
      <div className="rounded-lg border border-line bg-panel p-4">
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-white/50">Откуда пришли</h3>
        {parent ? (
          <a href={href({ name: 'lesson', id: parent.id })} className="block rounded-md p-2 hover:bg-white/5">
            <span className="block text-sm font-medium text-fg">{parent.name}</span>
            <span className="block text-xs text-muted">{parent.eco} · {parent.nameEn}</span>
          </a>
        ) : (
          <p className="text-sm text-muted">Это исходная позиция семейства.</p>
        )}
        <a href={href({ name: 'category', id: 'encyclopedia' })} className="mt-2 inline-block text-sm text-accent hover:underline">
          Вся энциклопедия →
        </a>
      </div>
      <div className="rounded-lg border border-line bg-panel p-4">
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-white/50">
          Продолжения {children.length ? `(${children.length})` : ''}
        </h3>
        {children.length ? (
          <ul className="grid gap-1 sm:grid-cols-2">
            {children.map((c) => (
              <li key={c.id}>
                <a href={href({ name: 'lesson', id: c.id })} className="block rounded-md p-2 hover:bg-white/5">
                  <span className="block text-sm font-medium text-fg">{short(c.name)}</span>
                  <span className="block truncate font-mono text-xs text-muted">
                    {c.eco} · {lastMoves(c.moves, entry.moves.length)}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">У этого варианта нет именованных продолжений в каталоге.</p>
        )}
      </div>
    </section>
  )
}

function LessonInfo({ lesson }: { lesson: Lesson }) {
  if (lesson.generated) return <EncyclopediaLinks lesson={lesson} />
  const block = (title: string, items: string[] | undefined, tone: string) =>
    items && items.length ? (
      <div className="rounded-lg border border-line bg-panel p-4">
        <h3 className={`mb-2 text-sm font-semibold uppercase tracking-wider ${tone}`}>{title}</h3>
        <ul className="space-y-1.5 text-sm leading-relaxed text-fg/90">
          {items.map((x) => (
            <li key={x} className="flex gap-2">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-current opacity-60" />
              {x}
            </li>
          ))}
        </ul>
      </div>
    ) : null

  return (
    <section className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      <div className="rounded-lg border border-line bg-panel p-4 md:col-span-2 xl:col-span-1">
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-white/50">О материале</h3>
        <p className="text-sm leading-relaxed text-fg/90">{lesson.summary}</p>
      </div>
      {block('Главные идеи', lesson.ideas, 'text-sky-300')}
      {block('Плюсы', lesson.pros, 'text-accent')}
      {block('Минусы', lesson.cons, 'text-rose-300')}
    </section>
  )
}
