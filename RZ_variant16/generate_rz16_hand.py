# -*- coding: utf-8 -*-
"""Компактная версия расчетной работы (вариант 16) — образец для рукописного оформления.
Использует расчет из generate_rz16.py.  Запуск: python3 generate_rz16_hand.py out.html"""
import os, sys, runpy, tempfile

OUT_HTML = sys.argv[1]
here = os.path.dirname(os.path.abspath(__file__))
argv0 = sys.argv[:]
sys.argv = ["generate_rz16.py", os.path.join(tempfile.gettempdir(), "_rz16_full.html")]
import io, contextlib
with contextlib.redirect_stdout(io.StringIO()):
    g = runpy.run_path(os.path.join(here, "generate_rz16.py"))
sys.argv = argv0

works, tp, tl, Rev, pred, inc, out = g["works"], g["tp"], g["tl"], g["Rev"], g["pred"], g["inc"], g["out"]
N, final, TKR, TKR2, T_DIR, crit, paths, dur = (g[k] for k in
    ("N", "final", "TKR", "TKR2", "T_DIR", "crit", "paths", "dur"))
f, T, TW, TWs, RR, rr, Rev_ = (g[k] for k in ("f", "T", "TW", "TWs", "RR", "rr", "Rev_"))
svg_graph = g["svg_graph"]

SHORT = {  # короткие наименования для таблицы (как в образце)
    (0, 1): "Доизготовление конструкций",
    (0, 4): "Организация монтажной площадки",
    (1, 2): "Строительные работы",
    (2, 3): "Транспортные работы",
    (3, 4): "Исправление заводских дефектов",
    (4, 5): "Монтаж тягодутьевых устройств",
    (4, 7): "Монтаж котлоагрегата (газомазутный, 320 т/ч)",
    (5, 6): "Монтаж станционных трубопроводов",
    (6, 8): "Монтаж общестанционного оборудования",
    (7, 9): "Обмуровка котла",
    (7, 11): "Монтаж турбоагрегата 100 МВт",
    (8, 17): "Монтаж береговой насосной и цирк. водоводов",
    (9, 10): "Монтаж газопроводов котла",
    (10, 13): "Монтаж мазутного хозяйства",
    (11, 12): "Монтаж КИП и автоматики",
    (12, 17): "Тепловая изоляция",
    (13, 14): "Монтаж мазутопроводов на эстакадах",
    (14, 15): "Монтаж общестанционных газопроводов",
    (15, 16): "Монтаж прочего оборудования",
    (16, 17): "Обслуживание и ремонт механизмов и инструмента",
}
DN = ""  # в рукописном варианте единицы пишем один раз в заголовке пункта

H = []
a = H.append
a('''<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8">
<title>Вариант 16 — образец для рукописного оформления</title>
<style>
@page { size: A4; margin: 15mm 15mm 15mm 22mm; }
@page land { size: A4 landscape; margin: 10mm; }
body { font-family: "Liberation Serif", "Times New Roman", serif; font-size: 13.5pt; line-height: 1.4; }
.sheet { page-break-after: always; position: relative; }
.sheet:last-child { page-break-after: auto; }
.lst { position: absolute; right: 0; top: -9mm; font-size: 9.5pt; color: #666; font-family: "Liberation Sans", sans-serif; }
h1 { font-size: 16pt; text-align: center; margin: 0 0 6pt; font-weight: normal; text-decoration: underline; }
h2 { font-size: 14.5pt; margin: 10pt 0 3pt; font-weight: bold; }
p { margin: 2pt 0; }
.tv { font-style: italic; white-space: nowrap; display: inline-block; }
.tv sub, .tv sup { font-size: 70%; font-style: normal; }
.ss { display: inline-block; vertical-align: -0.62em; line-height: 1.05; font-size: 68%; font-style: normal; margin-left: 1px; text-align: left; }
.ss > span { display: block; }
.cols { column-count: 2; column-gap: 10mm; }
.cols p { break-inside: avoid; margin: 0 0 3pt; }
.one p { margin: 0 0 3pt; }
.f { text-align: left; margin: 2pt 0 6pt 0; font-size: 15pt; }
table { border-collapse: collapse; width: 100%; margin: 4pt 0; }
th, td { border: 1px solid #000; padding: 1.5pt 5pt; }
th { font-weight: normal; text-align: center; }
td.c { text-align: center; white-space: nowrap; }
.title { text-align: center; height: 262mm; position: relative; font-size: 15pt; line-height: 1.6; }
.title .mid { margin-top: 70mm; }
.title .who { position: absolute; right: 0; top: 185mm; text-align: left; }
.title .city { position: absolute; bottom: 0; width: 100%; }
.land { page: land; }
.hint { font-family: "Liberation Sans", sans-serif; font-size: 9.5pt; color: #555; border: 1px dashed #999; padding: 3pt 6pt; margin: 4pt 0 8pt; line-height: 1.35; }
</style></head><body>''')

# Лист 1 — титульный
a('''<div class="sheet"><div class="title">
Министерство науки и высшего образования РФ<br>
Федеральное государственное бюджетное образовательное учреждение высшего образования<br>
«Казанский государственный энергетический университет»
<div class="mid">Расчетное задание<br>по дисциплине: «Монтаж, наладка, эксплуатация и ремонт ТЭУ»<br>
на тему: «Расчет сетевого графика монтажных работ при строительстве ТЭС»<br>Вариант 16</div>
<div class="who">Выполнил:<br>ст. гр. ____________<br>____________________<br>Проверил:<br>____________________</div>
<div class="city">Казань 2026</div></div></div>''')

# Лист 2 — исходные данные и таблица работ
a('<div class="sheet">')
a('<div class="hint">Подсказка (не переписывать): продолжительности котла и турбины — по «Справочнику монтажника», табл. 1.17 и 1.16 (мес × 30 дн.); котел 320 т/ч: 5,4 · 0,85 (газ/мазут) · 30 = 137,7 ≈ 138 дн. Работы для угля заменены работами для газа и мазута. Обоснование каждой цифры — в полной версии PDF, таблица раздела 2.</div>')
a('<h1>Исходные данные</h1>')
a('''<table style="width:85%"><tr><td>Мощность блока электростанции, МВт</td><td class="c">100</td></tr>
<tr><td>Топливо основное / резервное</td><td class="c">газ / мазут</td></tr>
<tr><td>Паропроизводительность котлоагрегатов</td><td class="c">320 т/ч (б)</td></tr></table>''')
a('<table style="margin-top:8pt"><tr><th style="width:62%">Наименование работы</th><th>Код работы</th><th>Продолжи&shy;тельность, дн.</th></tr>')
for n, w in enumerate(works, 1):
    a(f'<tr><td>{n}. {SHORT[(w["i"], w["j"])]}</td><td class="c">{w["i"]}–{w["j"]}</td><td class="c">{f(w["t"])}</td></tr>')
a('</table></div>')

# Лист 3 — ранние и поздние сроки
a('<div class="sheet">')
a('<h1>Расчет сетевого графика</h1>')
a(f'<h2>1) Ранние сроки свершения событий, дн.</h2><p class="f">{T("i","р")} = max ( {T("h","р")} + {TW("h","i")} )</p>')
a('<div class="cols">')
a(f'<p>{T(0,"р")} = 0</p>')
for k in range(1, N):
    if len(inc[k]) == 1:
        i, t = inc[k][0]
        a(f'<p>{T(k,"р")} = {f(tp[i])} + {f(t)} = {f(tp[k])}</p>')
    else:
        nums = "; ".join(f'{f(tp[i])} + {f(t)}' for i, t in inc[k])
        a(f'<p>{T(k,"р")} = max({nums}) = {f(tp[k])}</p>')
a('</div>')
a(f'<h2>2) Поздние сроки свершения событий, дн.</h2><p class="f">{T("i","п")} = min ( {T("j","п")} − {TW("i","j")} )</p>')
a('<div class="cols">')
a(f'<p>{T(final,"п")} = {T(final,"р")} = {f(TKR)}</p>')
for k in range(N - 2, -1, -1):
    if len(out[k]) == 1:
        j, t = out[k][0]
        a(f'<p>{T(k,"п")} = {f(tl[j])} − {f(t)} = {f(tl[k])}</p>')
    else:
        nums = "; ".join(f'{f(tl[j])} − {f(t)}' for j, t in sorted(out[k]))
        a(f'<p>{T(k,"п")} = min({nums}) = {f(tl[k])}</p>')
a('</div></div>')

# Лист 4 — резервы событий, сроки работ
a('<div class="sheet">')
a(f'<h2>3) Резервы времени событий, дн.</h2><p class="f">{Rev_("i")} = {T("i","п")} − {T("i","р")}</p>')
a('<div class="cols">')
for k in range(N):
    a(f'<p>{Rev_(k)} = {f(tl[k])} − {f(tp[k])} = {f(Rev[k])}</p>')
a('</div>')
a(f'<h2>4) Ранние и поздние сроки начала и окончания работ, дн.</h2>'
  f'<p class="f" style="font-size:13.5pt">{TWs("i","j","р.н")} = {T("i","р")}; &nbsp; {TWs("i","j","р.о")} = {T("i","р")} + {TW("i","j")}; &nbsp; '
  f'{TWs("i","j","п.о")} = {T("j","п")}; &nbsp; {TWs("i","j","п.н")} = {T("j","п")} − {TW("i","j")}</p>')
a('<table style="font-size:11.5pt;line-height:1.25"><tr><th><i>i–j</i></th><th><i>t<sub>i–j</sub></i></th>'
  '<th><i>t</i><sup>р.н</sup></th><th><i>t</i><sup>р.о</sup></th><th><i>t</i><sup>п.н</sup></th><th><i>t</i><sup>п.о</sup></th></tr>')
for w in works:
    a(f'<tr><td class="c">{w["i"]}–{w["j"]}</td><td class="c">{f(w["t"])}</td><td class="c">{f(w["rn"])}</td>'
      f'<td class="c">{f(w["ro"])}</td><td class="c">{f(w["pn"])}</td><td class="c">{f(w["po"])}</td></tr>')
a('</table></div>')

# Лист 5 — полные и частные резервы работ
a('<div class="sheet">')
a(f'<h2>5) Полные резервы времени работ, дн.</h2><p class="f">{RR("i","j")} = {T("j","п")} − {T("i","р")} − {TW("i","j")}</p>')
a('<div class="cols">')
for w in works:
    i, j = w["i"], w["j"]
    a(f'<p>{RR(i,j)} = {f(w["po"])} − {f(w["rn"])} − {f(w["t"])} = {f(w["R"])}</p>')
a('</div>')
a(f'<h2>6) Частные резервы времени работ, дн.</h2><p class="f">{rr("i","j")} = {T("j","р")} − {T("i","р")} − {TW("i","j")}</p>')
a('<div class="cols">')
for w in works:
    i, j = w["i"], w["j"]
    a(f'<p>{rr(i,j)} = {f(tp[j])} − {f(w["rn"])} − {f(w["t"])} = {f(w["r"])}</p>')
a('</div></div>')

# Лист 6 — критический путь, оптимизация, вывод
a('<div class="sheet">')
a('<h2>7) Критический путь</h2>')
a('<p>Полные пути сети и их продолжительность, дн.:</p><div class="one">')
for p, L in paths:
    terms = " + ".join(f(dur[(p[q], p[q+1])]) for q in range(len(p) - 1))
    mark = " — критический" if p == crit else ""
    a(f'<p>{"–".join(map(str, p))}: {terms} = {f(L)}{mark}</p>')
a('</div>')
a(f'<p>Критический путь: {"–".join(map(str, crit))}; <span class="tv">t<sub>кр</sub></span> = {f(TKR)} дн. '
  f'На нем все резервы событий и работ равны нулю.</p>')
a('<h2>8) Оптимизация</h2>')
a(f'<p>Директивный срок монтажа (табл. 1.14 справочника): 16 мес · 30 = {T_DIR} дн.</p>')
a(f'<p>Δ<i>t</i> = {f(TKR)} − {T_DIR} = {f(TKR - T_DIR)} дн. &gt; 0 — график нужно сократить.</p>')
a(f'<p>Часть рабочих и механизмов с работ, имеющих резерв (4–5, 5–6, 6–8, 8–17: <i>R</i> = 208 дн.), передаем на критическую работу 10–13 '
  f'«Монтаж мазутного хозяйства»: {TW(10,13)} = 67 дн. вместо 75 (нижняя граница норматива 67–75 дн.).</p>')
a(f'<p><span class="tv">t<sub>кр</sub></span> = {f(TKR)} − 8 = {f(TKR2)} дн.; &nbsp; Δ<i>t</i> = {f(TKR2)} − {T_DIR} = {f(TKR2 - T_DIR)} дн. &lt; 0 — укладываемся в директивный срок.</p>')
a('<h2>Вывод</h2>')
a(f'<p>Продолжительность монтажа по критическому пути — {f(TKR)} дн. Критические работы: доизготовление конструкций, '
  f'строительные и транспортные работы, исправление заводских дефектов, монтаж котла, обмуровка, газопроводы котла, мазутное хозяйство, '
  f'мазутопроводы, общестанционные газопроводы, прочее оборудование, обслуживание механизмов. Наибольшие резервы: ветвь станционных '
  f'трубопроводов и береговой насосной — 208 дн., ветвь турбоагрегата и КИП — 61 дн. После оптимизации {f(TKR2)} дн.</p>')
a('<p style="margin-top:14pt">Дата ____________ &nbsp;&nbsp;&nbsp; Подпись ____________</p>')
a('</div>')

# Лист 7 — график
a('<div class="sheet land">')
a(f'<h1 style="text-decoration:none;font-weight:bold">Сетевой график (вариант 16), <span class="tv">t<sub>кр</sub></span> = {f(TKR)} дн.</h1>')
a('<div class="hint">При переписывании: критический путь обвести жирной (или красной) линией; кружок делится на 4 сектора: вверху — номер события, слева — ранний срок, справа — поздний, внизу — номер предшествующего события.</div>')
a(svg_graph())
a('</div>')

a('</body></html>')
open(OUT_HTML, "w", encoding="utf-8").write("\n".join(H))
print("ok")
