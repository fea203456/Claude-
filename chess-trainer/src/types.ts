// Типы шахматной базы знаний.
// Вся база лежит в src/data/*.ts — по файлу на категорию.

export type CategoryId =
  | 'white-openings'
  | 'black-openings'
  | 'gambits'
  | 'traps'
  | 'tactics'
  | 'endgame'
  | 'strategy'
  | 'encyclopedia'

export type Difficulty = 'beginner' | 'intermediate' | 'advanced'

/** Сторона, за которую изучается материал (и за которую пользователь играет в тренировке). */
export type Side = 'white' | 'black'

export type Tag =
  | 'агрессивный'
  | 'позиционный'
  | 'острый'
  | 'солидный'
  | 'гамбит'
  | 'жертва'
  | 'ловушка'
  | 'мат'
  | 'тактика'
  | 'эндшпиль'
  | 'техника'
  | 'стратегия'
  | 'классика'
  | 'система'
  | 'контратака'

/**
 * Стрелка на доске: "e2e4" (зелёная по умолчанию) или "e2e4:r" с цветом.
 * Цвета: g — зелёный, r — красный, y — жёлтый, b — синий.
 */
export type ArrowSpec = string

/** Один полуход варианта с комментарием. */
export interface MoveStep {
  /** Ход в стандартной алгебраической нотации (SAN), ровно как его выдаёт chess.js: "Nf3", "exd5", "O-O", "Qxf7#". */
  san: string
  /** Почему делается этот ход: идея, плюсы и минусы. */
  comment: string
  /** Стрелки ключевых идей, показываемые после этого хода. */
  arrows?: ArrowSpec[]
}

/** Ветка (вариант) внутри материала. */
export interface Line {
  id: string
  name: string
  /** Вводный комментарий к стартовой позиции ветки. */
  description?: string
  /** Стартовая позиция ветки, если отличается от позиции материала. */
  fen?: string
  /** Сторона для тренировки, если отличается от стороны материала. */
  side?: Side
  /**
   * Продолжение другой ветки: первые `ply` полуходов берутся из ветки `line`,
   * а затем идут собственные `moves`. Позволяет не дублировать общий ствол.
   */
  extends?: { line: string; ply: number }
  moves: MoveStep[]
  /** Стрелки для стартовой позиции ветки. */
  introArrows?: ArrowSpec[]
  /** Ожидаемый итог (проверяется скриптом валидации). */
  expect?: 'checkmate' | 'stalemate'
}

/** Карточка базы: дебют, гамбит, ловушка, тактический приём, эндшпиль или стратегическая тема. */
export interface Lesson {
  id: string
  category: CategoryId
  title: string
  /** Код ECO или краткая подпись (например, «C50» или «Тактика»). */
  eco?: string
  /** Оригинальное (английское) название — для записей энциклопедии. */
  nameEn?: string
  /** Запись сгенерирована из каталога дебютов, а не написана вручную. */
  generated?: boolean
  summary: string
  side: Side
  difficulty: Difficulty
  tags: Tag[]
  ideas?: string[]
  pros?: string[]
  cons?: string[]
  /** Стартовая позиция (FEN) для всех веток. По умолчанию — начальная расстановка. */
  fen?: string
  lines: Line[]
}

export interface Category {
  id: CategoryId
  title: string
  short: string
  description: string
}

/** Ход после разворачивания ветки через chess.js. */
export interface ResolvedStep extends MoveStep {
  from: string
  to: string
  promotion?: string
  color: 'w' | 'b'
  moveNumber: number
  fenBefore: string
  fenAfter: string
}

export interface ResolvedLine {
  lesson: Lesson
  line: Line
  startFen: string
  side: Side
  intro: string
  introArrows: ArrowSpec[]
  steps: ResolvedStep[]
}
