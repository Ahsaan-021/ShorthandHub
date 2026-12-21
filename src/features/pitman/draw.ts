import type { Hook, Stroke, Vowel } from "./types"

type P = [number, number]
const add = (a: P, b: P, k = 1): P => [a[0] + b[0] * k, a[1] + b[1] * k]
/** screen angle in degrees: 0 = east, 90 = south */
const dir = (deg: number): P => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)]
const leftOf = (d: P): P => [d[1], -d[0]]
const rightOf = (d: P): P => [-d[1], d[0]]
const unit = (d: P): P => {
  const l = Math.hypot(d[0], d[1]) || 1
  return [d[0] / l, d[1] / l]
}

// chord = writing direction; bend: 0 straight, +1 / -1 = side the quarter circle bulges to
const SHAPES: Record<string, { chord: number; bend: -1 | 0 | 1 }> = {
  P: { chord: 45, bend: 0 }, B: { chord: 45, bend: 0 },
  T: { chord: 90, bend: 0 }, D: { chord: 90, bend: 0 },
  CH: { chord: 118, bend: 0 }, JH: { chord: 118, bend: 0 },
  K: { chord: 0, bend: 0 }, G: { chord: 0, bend: 0 },
  F: { chord: 45, bend: 1 }, V: { chord: 45, bend: 1 },
  TH: { chord: 90, bend: 1 }, DH: { chord: 90, bend: 1 },
  S: { chord: 90, bend: -1 }, Z: { chord: 90, bend: -1 },
  SH: { chord: 115, bend: -1 }, ZH: { chord: 115, bend: -1 },
  M: { chord: 0, bend: -1 }, N: { chord: 0, bend: 1 }, NG: { chord: 0, bend: 1 },
  LU: { chord: -52, bend: -1 }, LD: { chord: 128, bend: 1 },
  RU: { chord: -32, bend: 0 }, RD: { chord: 48, bend: -1 },
  // joined signs used in phrases
  ITICK: { chord: 66, bend: 0 }, IUP: { chord: -66, bend: 0 }, YOU: { chord: 0, bend: -1 },
  THE_DOWN: { chord: 115, bend: 0 }, THE_UP: { chord: -55, bend: 0 }, OF: { chord: 45, bend: 0 }, TODN: { chord: 45, bend: 0 }, TO: { chord: -45, bend: 0 },
  // curve strokes written the other way round (reversed forms for the R hook)
  FREV: { chord: 45, bend: -1 }, VREV: { chord: 45, bend: -1 }, THREV: { chord: 90, bend: -1 }, DHREV: { chord: 90, bend: -1 },
  SHOULD: { chord: -45, bend: 0 },
  SHUP: { chord: -65, bend: 1 }, HD: { chord: 128, bend: 0 }, HTICK: { chord: 128, bend: 0 },
  W: { chord: -32, bend: 0 }, Y: { chord: -32, bend: 0 }, H: { chord: -52, bend: 0 },
}

const TICK_LENGTH: Record<string, number> = { ITICK: 11, IUP: 11, YOU: 12, THE_DOWN: 10, THE_UP: 10, OF: 11, TODN: 11, TO: 11, SHOULD: 11, HTICK: 10 }

interface Seg {
  p0: P
  c1: P
  c2: P
  p1: P
  bend: number
  chord: number
  length: number
}

function makeSeg(s: Stroke, start: P): Seg {
  const shape = SHAPES[s.code]
  const length = TICK_LENGTH[s.code] ?? (s.half ? 15 : s.double ? 54 : 30)
  const p1 = add(start, dir(shape.chord), length)
  const k = shape.bend ? length * 0.3905 : length / 3
  return {
    p0: start,
    c1: add(start, dir(shape.chord + shape.bend * 45), k),
    c2: add(p1, dir(shape.chord - shape.bend * 45), -k),
    p1,
    bend: shape.bend,
    chord: shape.chord,
    length,
  }
}

function pointAt(s: Seg, t: number): { p: P; d: P } {
  const u = 1 - t
  const f = (i: 0 | 1) => u * u * u * s.p0[i] + 3 * u * u * t * s.c1[i] + 3 * u * t * t * s.c2[i] + t * t * t * s.p1[i]
  const g = (i: 0 | 1) => 3 * u * u * (s.c1[i] - s.p0[i]) + 6 * u * t * (s.c2[i] - s.c1[i]) + 3 * t * t * (s.p1[i] - s.c2[i])
  return { p: [f(0), f(1)], d: unit([g(0), g(1)]) }
}

const n1 = (x: number) => Math.round(x * 10) / 10

/** pen widths: the difference must stay clear on a phone and in the downloaded page */
const LIGHT = 1.15
const HEAVY = 3.4

export class Canvas {
  parts: string[] = []
  private xs: number[] = []
  private ys: number[] = []

  private see(...points: P[]) {
    for (const [x, y] of points) {
      this.xs.push(x)
      this.ys.push(y)
    }
  }

  curve(p0: P, c1: P, c2: P, p1: P, width: number) {
    this.see(p0, c1, c2, p1)
    const f = (p: P) => `${n1(p[0])},${n1(p[1])}`
    this.parts.push(`<path d="M${f(p0)}C${f(c1)} ${f(c2)} ${f(p1)}" stroke-width="${width}"/>`)
  }

  /** heavy curve: thin at both ends and thick in the middle, as written with a pen */
  swell(s: Seg, width: number) {
    this.see(s.p0, s.c1, s.c2, s.p1)
    const a: string[] = []
    const b: string[] = []
    for (let i = 0; i <= 24; i++) {
      const t = i / 24
      const { p, d } = pointAt(s, t)
      const half = (LIGHT + (width + 0.4 - LIGHT) * Math.sin(Math.PI * t) ** 0.6) / 2
      const l = add(p, leftOf(d), half)
      const r = add(p, rightOf(d), half)
      a.push(`${n1(l[0])},${n1(l[1])}`)
      b.unshift(`${n1(r[0])},${n1(r[1])}`)
    }
    this.parts.push(`<path d="M${a.join("L")}L${b.join("L")}Z" fill="currentColor" stroke-width="0.4"/>`)
  }

  line(a: P, b: P, width: number) {
    this.curve(a, add(a, add(b, a, -1), 1 / 3), add(a, add(b, a, -1), 2 / 3), b, width)
  }

  circle(c: P, r: number, filled = false) {
    this.see([c[0] - r, c[1] - r], [c[0] + r, c[1] + r])
    this.parts.push(
      `<circle cx="${n1(c[0])}" cy="${n1(c[1])}" r="${r}" ${filled ? 'fill="currentColor" stroke="none"' : 'stroke-width="1.3"'}/>`,
    )
  }

  result(lineY: number) {
    const minX = Math.min(...this.xs) - 7
    const width = Math.max(Math.max(...this.xs) + 7 - minX, 26)
    const minY = Math.min(lineY - 42, Math.min(...this.ys) - 6)
    const height = Math.max(lineY + 30, Math.max(...this.ys) + 6) - minY
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n1(minX)} ${n1(minY)} ${n1(width)} ${n1(height)}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">` +
      `<line x1="${n1(minX)}" x2="${n1(minX + width)}" y1="${lineY}" y2="${lineY}" stroke-width="0.6" opacity="0.25"/>` +
      this.parts.join("") +
      `</svg>`
    return { svg, width: Math.ceil(width), height: Math.ceil(height), line: lineY - minY }
  }
}

/** side on which a circle or hook sits, relative to the direction of writing */
function inside(seg: Seg, d: P): P {
  return seg.bend > 0 ? leftOf(d) : rightOf(d)
}

function hook(cv: Canvas, seg: Seg, atStart: boolean, kind: Hook, width: number, scale = 1) {
  const { p, d } = pointAt(seg, atStart ? 0 : 1)
  const right = kind === "R" || kind === "N" || kind === "W"
  const side = seg.bend ? inside(seg, d) : right ? rightOf(d) : leftOf(d)
  const size = (kind === "SHUN" ? 1.6 : kind === "L" ? 1.35 : 1) * scale
  const into: P = atStart ? d : [-d[0], -d[1]]
  const q = (a: number, b: number) => add(add(p, into, a * size), side, b * size)
  cv.curve(p, q(-3, 0.5), q(-2, 5.5), q(4, 4.5), width)
}

function circleOrLoop(cv: Canvas, seg: Seg, atStart: boolean, kind: string, side: P) {
  const { p, d } = pointAt(seg, atStart ? 0 : 1)
  if (kind === "ST" || kind === "STR") {
    // Teardrop: round at the end of the stroke, closing back onto the stroke further in.
    const into: P = atStart ? d : [-d[0], -d[1]]
    const [len, w] = kind === "STR" ? [17, 8] : [11, 5.5]
    const tip = pointAt(seg, atStart ? len / seg.length : 1 - len / seg.length).p
    const at = (a: number, b: number) => add(add(p, into, a), side, b)
    const shoulder = at(len * 0.25, w)
    cv.curve(p, at(-w * 0.5, 0), at(-w * 0.5, w), shoulder, 1.3)
    cv.curve(shoulder, at(len * 0.55, w), add(tip, side, w * 0.35), tip, 1.3)
    return
  }
  const r = kind === "SW" || kind === "SES" ? 4.8 : 3.1
  cv.circle(add(p, side, r), r)
}

function vowelMark(cv: Canvas, seg: Seg, vowel: Vowel, when: "before" | "after", nth: number) {
  // Diphthong signs sit right at the start or end of the stroke in first and third place.
  const at = vowel.mark === "dot" || vowel.mark === "dash" ? { 1: 0.12, 2: 0.5, 3: 0.88 } : { 1: 0.04, 2: 0.5, 3: 0.96 }
  const t = at[vowel.place] + nth * 0.14 * (vowel.place === 3 ? -1 : 1)
  const { p, d } = pointAt(seg, t)
  const downstroke = dir(seg.chord)[1] > 0.3
  const useRight = downstroke ? when === "before" : when === "after"
  const side = useRight ? rightOf(d) : leftOf(d)
  let c = add(p, side, 6)
  if (vowel.aspirate) cv.circle(add(c, side, 4), 1.1, true)
  if (vowel.semi) {
    // Left semicircle for a dot vowel, right semicircle for a dash vowel; always thin.
    const k = vowel.mark === "dot" ? -4.7 : 4.7
    return cv.curve(add(c, [-k / 2, -3.5]), add(c, [k, -3.5]), add(c, [k, 3.5]), add(c, [-k / 2, 3.5]), 1.1)
  }
  if (vowel.mark === "dot") return cv.circle(c, vowel.heavy ? 2.3 : 1.15, true)
  if (vowel.mark === "dash") return cv.line(add(c, side, -2.6), add(c, side, 2.6), vowel.heavy ? 3.2 : LIGHT)
  // Diphthong signs keep the same orientation on every stroke.
  const shapes: Record<string, P[]> = {
    I: [[-3, -3], [0, 3], [3, -3]],
    OI: [[-3, -3], [2, -3], [2, 3]],
    OW: [[-3, 3], [0, -3], [3, 3]],
    U: [[-3, 2], [-2.6, -0.5], [-1.5, -1.9], [0, -2.5], [1.5, -1.9], [2.6, -0.5], [3, 2]], // small arch
  }
  const shape = shapes[vowel.mark]
  if (vowel.joined) {
    // The sign touches the stroke: its end meets the start, or its start meets the end.
    const anchor = when === "before" ? shape[shape.length - 1] : shape[0]
    c = add(pointAt(seg, when === "before" ? 0 : 1).p, anchor, -1)
  }
  const points = shape.map((q): P => add(c, q))
  for (let i = 1; i < points.length; i++) cv.line(points[i - 1], points[i], 1.1)
  if (vowel.triphone) {
    const tip = points[points.length - 1]
    cv.line(tip, add(tip, [3, 1.5]), 1.1)
  }
}

export function drawStrokes(strokes: Stroke[], place: 1 | 2 | 3, comDot = false, extra: { ingDot?: boolean; selfCircle?: boolean } = {}) {
  const segs: Seg[] = []
  let cursor: P = [0, 0]
  for (const s of strokes) {
    let start = s.disjoin ? add(cursor, [8, 4]) : cursor
    if (s.cross && segs.length) {
      const probe = makeSeg(s, [0, 0])
      start = add(pointAt(segs[segs.length - 1], 0.5).p, probe.p1, -0.5)
    }
    const seg = makeSeg(s, start)
    segs.push(seg)
    cursor = seg.p1
  }

  // The first vowel of the word decides the position of the first up or down stroke.
  const lineY = 0
  const key = segs.find((s, i) => strokes[i].code !== "HTICK" && !strokes[i].cross && Math.abs(dir(s.chord)[1]) > 0.3)
  let shift: number
  if (strokes[0].code === "ITICK") {
    // In a phrase the first word keeps its own position: "I" is first position.
    shift = lineY - 30 - segs[0].p0[1]
  } else if (key) {
    const top = Math.min(key.p0[1], key.p1[1])
    const bottom = Math.max(key.p0[1], key.p1[1])
    shift = place === 1 ? lineY - 9 - bottom : place === 2 ? lineY - bottom : lineY - (top + bottom) / 2
  } else {
    shift = (place === 1 ? lineY - 18 : lineY) - segs[0].p0[1]
  }
  for (const s of segs) {
    for (const k of ["p0", "c1", "c2", "p1"] as const) s[k] = [s[k][0], s[k][1] + shift]
  }

  const cv = new Canvas()
  strokes.forEach((s, i) => {
    const seg = segs[i]
    const width = s.heavy ? HEAVY : LIGHT
    const hookWidth = Math.min(width, 1.6) // a hook stays open only if written lightly
    if (s.heavy && seg.bend) cv.swell(seg, width)
    else cv.curve(seg.p0, seg.c1, seg.c2, seg.p1, width)

    // On a straight stroke a circle written on the R-hook side already stands for s + consonant + r.
    if (s.startHook && !(s.startHook === "R" && s.startCircle && !seg.bend)) hook(cv, seg, true, s.startHook, hookWidth, s.bigHook ? 1.7 : 1)
    if (s.code === "W") hook(cv, seg, true, "W", hookWidth, s.bigHook ? 1.7 : 1)
    if (s.code === "Y") hook(cv, seg, true, "L", hookWidth)
    if (s.endHook) hook(cv, seg, false, s.endHook, hookWidth)

    const start = pointAt(seg, 0).d
    const end = pointAt(seg, 1).d
    if (s.startCircle) {
      let side = seg.bend ? inside(seg, start) : s.startHook === "R" ? rightOf(start) : leftOf(start)
      const prev = s.cross ? undefined : segs[i - 1]
      if (prev && !seg.bend && !prev.bend) {
        // Between two straight strokes the circle goes outside the angle.
        const a = pointAt(prev, 1).d
        side = a[0] * start[1] - a[1] * start[0] > 0 ? leftOf(start) : rightOf(start)
      }
      circleOrLoop(cv, seg, true, s.startCircle === "H" ? "S" : s.startCircle, side)
    }
    if (s.endCircle) {
      const side = seg.bend ? inside(seg, end) : s.endHook === "N" ? rightOf(end) : leftOf(end)
      circleOrLoop(cv, seg, false, s.endCircle, side)
    }

    if (s.semicircle) {
      const c = add(seg.p0, start, -5)
      cv.curve(add(c, [0, -3.5]), add(c, [4.7, -3.5]), add(c, [4.7, 3.5]), add(c, [0, 3.5]), 1.2)
    }
    s.before.forEach((v, k) => vowelMark(cv, seg, v, "before", k))
    s.after.forEach((v, k) => vowelMark(cv, seg, v, "after", k))
  })
  if (comDot) cv.circle(add(segs[0].p0, [-6, -1]), 1.1, true)
  if (extra.ingDot) cv.circle(add(segs[segs.length - 1].p1, [6, 2]), 1.2, true)
  if (extra.selfCircle) cv.circle(add(segs[0].p0, [-9, 4]), 3.1)
  return cv.result(lineY)
}
