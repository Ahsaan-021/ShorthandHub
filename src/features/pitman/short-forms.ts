import { Canvas } from "./draw"

// Only the short forms printed in S. J. Šarman, "Writing Pitman shorthand with
// Metafont and LaTeX" (EuroTeX 2009), page E109. Add more after checking a textbook.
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
  and: [line(0, 0, 9, -9)],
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
  in: [curve([0, -8, 8, 1, 22, 1, 30, -8], 1.4)],
  thing: [curve([0, -8, 8, 1, 22, 1, 30, -8], 3.6)],
}

export const SHORT_FORMS = Object.keys(FORMS)

export function drawShortForm(word: string) {
  if (!Object.hasOwn(FORMS, word)) return null
  const cv = new Canvas()
  for (const mark of FORMS[word]) mark(cv)
  return cv.result(0)
}
