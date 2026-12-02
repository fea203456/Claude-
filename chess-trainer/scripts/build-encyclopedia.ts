/**
 * Собирает src/data/encyclopedia.json из каталога дебютов Lichess (CC0).
 * Запуск: npm run build:encyclopedia
 *
 * Каждая запись: [ECO, английское название, русское название, ходы SAN через пробел].
 * Ходы проигрываются через chess.js и сохраняются в его нормализованной записи.
 */
import { Chess } from 'chess.js'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(fileURLToPath(import.meta.url))
const tsvDir = join(root, 'data/lichess-openings')
const namesPath = join(root, 'data/opening-names-ru.json')
const familiesPath = join(root, 'data/opening-families-ru.json')

const names: Record<string, string> = existsSync(namesPath) ? JSON.parse(readFileSync(namesPath, 'utf8')) : {}
const families: Record<string, string> = JSON.parse(readFileSync(familiesPath, 'utf8'))

/** Если полного перевода нет — переводим хотя бы семейство, вариант оставляем как есть. */
function ruName(en: string): string {
  if (names[en]) return names[en]
  const [fam, ...rest] = en.split(': ')
  const famRu = families[fam] ?? fam
  return rest.length ? `${famRu}: ${rest.join(': ')}` : famRu
}

const rows: [string, string, string, string][] = []
let untranslated = 0
for (const file of readdirSync(tsvDir).filter((f) => f.endsWith('.tsv')).sort()) {
  const lines = readFileSync(join(tsvDir, file), 'utf8').split('\n').slice(1).filter(Boolean)
  for (const line of lines) {
    const [eco, name, pgn] = line.split('\t')
    const chess = new Chess()
    const sans = pgn
      .split(/\s+/)
      .filter((t) => t && !/^\d+\.+$/.test(t))
      .map((t) => {
        const m = chess.move(t)
        return m.san
      })
    if (!names[name]) untranslated++
    rows.push([eco, name, ruName(name), sans.join(' ')])
  }
}

writeFileSync(join(root, '../src/data/encyclopedia.json'), JSON.stringify(rows))
console.log(`Энциклопедия: ${rows.length} записей, без полного перевода: ${untranslated}`)
