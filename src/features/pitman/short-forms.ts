import { Canvas, drawStrokes } from "./draw"
import type { Stroke } from "./types"

// Sign short forms: S. J. Šarman, "Writing Pitman shorthand with Metafont and LaTeX"
// (EuroTeX 2009) and the New Era lists at long-live-pitmans-shorthand.org.uk.
type Mark = (cv: Canvas) => void

const dot = (x: number, y: number, r = 1.8): Mark => (cv) => cv.circle([x, y], r, true)
const line = (x1: number, y1: number, x2: number, y2: number, w = 1.4): Mark => (cv) => cv.line([x1, y1], [x2, y2], w)
const ring = (x: number, y: number): Mark => (cv) => cv.circle([x, y], 3.1)
const curve = (p: number[], w: number): Mark => (cv) =>
  cv.curve([p[0], p[1]], [p[2], p[3]], [p[4], p[5]], [p[6], p[7]], w)

const FORMS: Record<string, Mark[]> = {
  the: [dot(0, -1.5)],
  a: [dot(0, -20)],
  an: [dot(0, -20)],
  and: [line(0, -23, 9, -32)],
  should: [line(0, 0, 9, -9)],
  all: [line(0, -24, 10, -14, 3.6)],
  two: [line(0, -10, 10, 0, 3.6)],
  on: [line(0, -30, 0, -22)],
  but: [line(0, -8, 0, 0)],
  oh: [line(0, -30, 0, -22, 3.6)],
  owe: [line(0, -30, 0, -22, 3.6)],
  awe: [line(9, -32, 0, -23, 3.6)],
  ought: [line(9, -32, 0, -23, 3.6)],
  who: [line(9, -9, 0, 0, 3.6)],
  how: [line(0, 0, 5, -10), line(5, -10, 10, 0)],
  with: [curve([7, -28, -1, -29, -1, -20, 7, -21], 1.4)],
  when: [curve([7, -7, -1, -8, -1, 1, 7, 0], 1.4)],
  what: [curve([0, -28, 8, -29, 8, -20, 0, -21], 1.4)],
  would: [curve([0, -7, 8, -8, 8, 1, 0, 0], 1.4)],
  is: [ring(0, -3.1)],
  as: [ring(0, -20)],
  of: [line(0, -24, 10, -14)],
  you: [curve([0, -2, 0, -12, 11, -12, 11, -2], 1.4)],
  i: [line(0, -32, 5, -22), line(5, -22, 10, -32)],
  to: [line(0, -10, 10, 0)],
  too: [line(0, -10, 10, 0, 3.6)],
  it: [line(0, -30, 0, 0)],
  be: [line(0, -30, 21, -9, 3.6)],
  being: [line(0, -30, 21, -9, 3.6), dot(26, -7)],
  do: [line(0, -30, 0, 0, 3.6)],
  doing: [line(0, -30, 0, 0, 3.6), dot(5, 2)],
  thing: [curve([0, -8, 8, 1, 22, 1, 30, -8], 3.6)],
}

type Place = 1 | 2 | 3
const HEAVY = ["G", "DH", "ZH", "B", "D", "V"]
const st = (code: string, extra: Partial<Stroke> = {}): Stroke => ({ code, heavy: HEAVY.includes(code), before: [], after: [], ...extra })

// New Era short forms written as strokes, with their position (1 above, 2 on, 3 through the line).
// Outlines follow the lists at long-live-pitmans-shorthand.org.uk/short-forms-intro.htm
const STROKE_FORMS: Record<string, [Stroke, Place]> = {
  put: [st("P"), 3], much: [st("CH"), 1], which: [st("CH"), 2],
  can: [st("K"), 1], come: [st("K"), 2], go: [st("G"), 1], give: [st("G"), 2], given: [st("G"), 2],
  cannot: [st("K", { endHook: "N" }), 1], "can't": [st("K", { endHook: "N" }), 1],
  quite: [st("K", { half: true }), 1], could: [st("K", { half: true }), 2],
  call: [st("K", { startHook: "L" }), 1], care: [st("K", { startHook: "R" }), 2], because: [st("K", { endCircle: "S" }), 1],
  think: [st("TH"), 2], thank: [st("TH"), 1], though: [st("DH"), 1], although: [st("DH"), 1], them: [st("DH"), 2],
  this: [st("DH", { endCircle: "S" }), 2], thus: [st("DH", { endCircle: "S" }), 3], these: [st("DH", { endCircle: "S" }), 3],
  those: [st("DH", { endCircle: "S" }), 1], that: [st("DH", { half: true }), 1], without: [st("DH", { half: true }), 2],
  shall: [st("SH"), 2], usual: [st("ZH"), 2], usually: [st("ZH"), 2], me: [st("M"), 1], him: [st("M"), 2],
  have: [st("V"), 2],
  in: [st("N"), 1], any: [st("N"), 1],
  for: [st("F"), 1], from: [st("FREV", { startHook: "R" }), 2], very: [st("VREV", { heavy: true, startHook: "R" }), 2],
  over: [st("V", { startHook: "R" }), 1], however: [st("V", { startHook: "R" }), 2],
  there: [st("DHREV", { heavy: true, startHook: "R" }), 2], their: [st("DHREV", { heavy: true, startHook: "R" }), 2],
  therefore: [st("DHREV", { heavy: true, startHook: "R", double: true }), 3],
  third: [st("THREV", { startHook: "R", half: true }), 2], within: [st("DH", { endHook: "N" }), 3],
  themselves: [st("DH", { endCircle: "SW" }), 2],
  was: [st("Z", { heavy: true }), 2], whose: [st("Z", { heavy: true }), 3], wish: [st("SH"), 3],
  sure: [st("SH", { startHook: "R" }), 3], pleasure: [st("ZH", { startHook: "R" }), 2],
  myself: [st("M", { endCircle: "S" }), 1], himself: [st("M", { endCircle: "S" }), 2], most: [st("M", { endCircle: "ST" }), 1],
  more: [st("M", { startHook: "R" }), 1],
  important: [st("M", { heavy: true }), 1], importance: [st("M", { heavy: true }), 1],
  improve: [st("M", { heavy: true }), 2], improved: [st("M", { heavy: true }), 2], improvement: [st("M", { heavy: true }), 2],
  impossible: [st("M", { heavy: true, endCircle: "S" }), 1],
  are: [st("RU"), 2], our: [st("RU"), 3], hour: [st("RU"), 3], we: [st("W"), 2],
}

/** Stroke used for a word when it is part of a phrase. */
export function phraseStroke(word: string): Stroke | null {
  const extra: Record<string, Stroke> = {
    should: st("SHOULD"), of: st("OF"), to: st("TO"), be: st("B"), it: st("T"), do: st("D"), am: st("M"),
    the: st("THE_DOWN"), you: st("YOU"), will: st("LU", { startHook: "W" }),
  }
  const found = Object.hasOwn(STROKE_FORMS, word) ? STROKE_FORMS[word][0] : Object.hasOwn(extra, word) ? extra[word] : null
  return found && { ...found, before: [], after: [] }
}

export const SHORT_FORMS = [...Object.keys(FORMS), ...Object.keys(STROKE_FORMS), "has", "his"]

export function drawShortForm(word: string) {
  if (word === "has") word = "as"
  if (word === "his") word = "is"
  if (Object.hasOwn(STROKE_FORMS, word)) {
    const [stroke, place] = STROKE_FORMS[word]
    return drawStrokes([{ ...stroke }], place)
  }
  if (!Object.hasOwn(FORMS, word)) return null
  const cv = new Canvas()
  for (const mark of FORMS[word]) mark(cv)
  return cv.result(0)
}
