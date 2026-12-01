import type { Category } from '../types'

export const categories: Category[] = [
  {
    id: 'white-openings',
    title: 'Дебюты за белых',
    short: 'За белых',
    description: 'Надёжный репертуар за белых: классические открытые начала и универсальные системы.',
  },
  {
    id: 'black-openings',
    title: 'Дебюты за черных',
    short: 'За черных',
    description: 'Защиты против 1.e4 и 1.d4: от острой Сицилианской до солидной Каро-Канн.',
  },
  {
    id: 'gambits',
    title: 'Гамбиты',
    short: 'Гамбиты',
    description: 'Жертва пешки ради развития, инициативы и атаки. Как играть и как защищаться.',
  },
  {
    id: 'traps',
    title: 'Дебютные ловушки',
    short: 'Ловушки',
    description: 'Знаменитые ловушки и быстрые маты, в которые попадаются даже опытные игроки.',
  },
  {
    id: 'tactics',
    title: 'Тактические приемы',
    short: 'Тактика',
    description: 'Типовые удары на конкретных позициях: вилка, связка, вскрытый шах, отвлечение и др.',
  },
  {
    id: 'endgame',
    title: 'Базовый эндшпиль',
    short: 'Эндшпиль',
    description: 'Позиции, которые нужно знать наизусть: правило квадрата, оппозиция, элементарные маты.',
  },
  {
    id: 'strategy',
    title: 'База и стратегия',
    short: 'Стратегия',
    description: 'Принципы, на которых держится вся игра: центр, развитие, рокировка, пешечная структура.',
  },
]

export const categoryById = Object.fromEntries(categories.map((c) => [c.id, c])) as Record<
  Category['id'],
  Category
>
