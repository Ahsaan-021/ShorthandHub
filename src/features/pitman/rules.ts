import type { Consonant } from "./sounds"
import type { Stroke, Version, Vowel } from "./types"

const HEAVY = new Set(["B", "D", "JH", "G", "V", "DH", "Z", "ZH", "NG"])
const STRAIGHT = new Set(["P", "B", "T", "D", "CH", "JH", "K", "G"])
const CURVES = new Set(["F", "V", "TH", "DH", "S", "Z", "M", "N", "NG", "L"])
const R_HOOK = new Set([...STRAIGHT, "F", "V", "TH", "DH", "SH", "ZH", "M", "N"])
const L_HOOK = new Set([...STRAIGHT, "F", "V", "SH"])

const isS = (c?: string) => c === "S" || c === "Z"
const isTD = (c?: string) => c === "T" || c === "D"
const strong = (list: Vowel[]) => list.filter((x) => !x.weak)

export function buildStrokes(cons: Consonant[], tail: Vowel[], version: Version, opts: { wh?: boolean } = {}) {
  const strokes: Stroke[] = []
  const rules = new Set<string>()
  const n = cons.length
  const at = (i: number) => cons[i]?.c
  const vowelsBefore = (i: number) => (i < n ? cons[i].vb : tail)
  const syllables = cons.reduce((sum, x) => sum + x.vb.length, tail.length)
  /** true when nothing is sounded after consonant i except an optional final S */
  const ends = (i: number) =>
    (i === n - 1 && !tail.length) || (i === n - 2 && isS(at(n - 1)) && !strong(cons[n - 1].vb).length && !tail.length)

  let gap: Vowel[] = []
  let i = 0

  while (i < n) {
    let c = at(i)!
    let startCircle: Stroke["startCircle"]
    gap.push(...cons[i].vb)

    // Initial or medial circle / loop: the S is written on the following stroke.
    if (isS(c) && i < n - 1 && !(i === 0 && (cons[0].vb.length || c === "Z"))) {
      const next = at(i + 1)!
      const joined = !strong(cons[i + 1].vb).length && !cons[i + 1].vb.length
      if (i === 0 && next === "W" && joined && i + 2 < n) {
        startCircle = "SW"
        i += 2
        rules.add("SW: a large circle at the start")
      } else if (i === 0 && next === "T" && joined && i + 2 < n && !isS(at(i + 2)) && at(i + 2) !== "R") {
        startCircle = "ST"
        i += 2
        rules.add("ST: a small loop")
      } else {
        startCircle = "S"
        i += 1
        rules.add("S/Z: a small circle")
      }
      gap.push(...cons[i].vb)
      c = at(i)!
    }

    let semicircle = false
    const nextC = at(i + 1)
    const clear = i + 1 < n && !strong(cons[i + 1].vb).length
    const stroke: Stroke = { code: c, heavy: HEAVY.has(c), startCircle, before: [], after: [] }

    // Initial W as a small semicircle before simple K, G, M, R.
    if (
      i === 0 && c === "W" && !startCircle && !cons[0].vb.length && !opts.wh && ["K", "G", "M", "R"].includes(nextC ?? "") &&
      !["R", "L", "W"].includes(at(i + 2) ?? "") && !cons[i + 1].vb.some((x) => x.triphone)
    ) {
      semicircle = true
      i++
      gap.push(...cons[i].vb)
      c = at(i)!
      stroke.code = c
      stroke.heavy = HEAVY.has(c)
      stroke.semicircle = true
      rules.add("W: a small semicircle before the stroke")
    }

    // Compound strokes: KW, GW, WH, WL, Ler, Rer and MP / MB.
    let absorbed = 0
    const finalEr =
      i + 2 === n && nextC === "R" && !cons[i + 1].vb.some((x) => !x.weak) && cons[i + 1].vb.some((x) => x.sound === "ER") && !strong(tail).length
    const before = strokes[strokes.length - 1]?.code
    if (c === "L" && finalEr && ["N", "NG", "F", "V", "RU", "W", "Y", "H"].includes(before ?? "")) {
      stroke.code = "LD"
      stroke.heavy = true
      absorbed = 1
      rules.add("Ler: a thickened downward L for -er")
    } else if (c === "R" && finalEr && (strokes.length || startCircle) && version === "new-era") {
      stroke.code = "RD"
      stroke.heavy = true
      absorbed = 1
      rules.add("Rer: a thickened downward R")
    } else if ((c === "K" || c === "G") && at(i + 1) === "W" && !cons[i + 1].vb.length && version === "new-era") {
      stroke.startHook = "W"
      stroke.bigHook = true
      absorbed = 1
      rules.add(`${c}W: one stroke with a large hook`)
    } else if (c === "W" && nextC === "L" && cons[i + 1].vb.length && i === 0 && !semicircle) {
      stroke.code = "LU"
      stroke.startHook = "W"
      stroke.bigHook = opts.wh
      stroke.after.push(...strong(cons[i + 1].vb))
      absorbed = 1
      rules.add("WL: upward L with an initial hook")
    } else if (c === "W" && opts.wh && i === 0) {
      stroke.bigHook = true
      rules.add("WH: the Way stroke with a larger hook")
    } else if (
      // "timber", "chamber": alone or after a downstroke, MP is doubled to add -er.
      c === "M" && (nextC === "P" || nextC === "B") && at(i + 2) === "R" && i + 3 === n && !cons[i + 1].vb.length &&
      !strong(tail).length && cons[i + 2].vb.every((x) => x.weak) &&
      ["", "P", "B", "T", "D", "CH", "JH", "M"].includes(strokes[strokes.length - 1]?.code ?? "")
    ) {
      stroke.code = "M"
      stroke.heavy = true
      stroke.double = true
      absorbed = 2
      rules.add("MP / MB doubled: adds -er")
    } else if (c === "M" && (nextC === "P" || nextC === "B") && i + 1 < n && !cons[i + 1].vb.length && !["R", "L"].includes(at(i + 2) ?? "")) {
      stroke.code = "M"
      stroke.heavy = true
      absorbed = 1
      rules.add("MP / MB: a thickened M")
    }

    if (absorbed) {
      // the stroke and its direction are already settled
    } else if (c === "R") {
      const vowelBefore = gap.length > 0 && !startCircle
      const down = at(i + 1) === "M" || (i === 0 && vowelBefore) || (i === n - 1 && !tail.length && !gap.some((x) => x.weak))
      stroke.code = down ? "RD" : "RU"
      rules.add(down ? "R: the downward (curved) form" : "R: the upward (straight) form")
    } else if (c === "L") {
      const prev = strokes[strokes.length - 1]?.code
      const finalL = i === n - 1 && !strong(tail).length
      const initialBeforeK = i === 0 && cons[0].vb.length > 0 && ["K", "G", "M", "N", "NG"].includes(nextC ?? "") && clear
      const afterUp = finalL && ["F", "V", "RU", "W", "Y", "H"].includes(prev ?? "")
      stroke.code = prev === "N" || prev === "NG" || initialBeforeK || afterUp ? "LD" : "LU"
      if (stroke.code === "LD") rules.add("L: written downward here")
    } else if (c === "HH") {
      const tick = i === 0 && !cons[0].vb.length && ["M", "L", "R"].includes(nextC ?? "") && (nextC === "M" || !clear || i + 1 === n - 1)
      const down = n === 1 || nextC === "K" || nextC === "G"
      if (tick && !cons[1].vb.some((x) => x.triphone)) {
        stroke.code = "HTICK"
        rules.add("H: a tick before M, L or R")
      } else {
        stroke.code = down ? "HD" : "H"
        stroke.startCircle = startCircle ?? "H"
        rules.add(down ? "H: the downward form" : "H: the upward form")
      }
    } else if (c === "SH" || c === "ZH") {
      const prev = strokes[strokes.length - 1]?.code
      if (prev && ["D", "F", "V", "S", "Z", "LD"].includes(prev)) {
        stroke.code = "SHUP"
        rules.add("SH: written upward after this stroke")
      }
    }
    i += 1 + absorbed

    // Vowels in the gap: 1st and 2nd place go after the previous stroke, 3rd place before this one.
    const prev = strokes[strokes.length - 1]
    for (const vowel of gap) {
      if (prev && vowel.place < 3 && !vowel.next) prev.after.push(vowel)
      else stroke.before.push(vowel)
    }
    gap = []

    // Initial R and L hooks: consonant + r/l with no vowel between.
    const hooked = at(i)
    if (i < n && !stroke.startHook && !absorbed && (hooked === "R" || hooked === "L")) {
      const between = cons[i].vb
      const set = hooked === "R" ? R_HOOK : L_HOOK
      const syllabic = between.length === 1 && between[0].weak && (between[0].sound === "ER" || i === n - 1)
      // A final ER needs no vowel after it; DH/T/D + ER may instead double the previous curve.
      if (set.has(c) && (!between.length || syllabic)) {
        stroke.startHook = hooked
        rules.add(`${hooked} hook: ${c}${hooked} written as one hooked stroke`)
        i++
      }
    }

    // Endings: consume the consonants that are shown by changing this stroke.
    const absorb = () => {
      stroke.after.push(...strong(cons[i].vb))
      i++
    }
    const isStraight = STRAIGHT.has(c) || stroke.code === "RU"

    const ter = isTD(at(i)) || at(i) === "DH" || (stroke.code === "NG" && (at(i) === "K" || at(i) === "G"))
    if (CURVES.has(c) && !stroke.startHook && !(stroke.code === "LU" && !strokes.length && at(i) !== "T") && i + 1 < n && ter && at(i + 1) === "R") {
      const er = cons[i + 1].vb
      const vowelNext = i + 2 < n ? strong(cons[i + 2].vb).length : strong(tail).length
      if (er.length === 1 && er[0].sound === "ER" && er[0].weak && !vowelNext) {
        stroke.double = true
        rules.add("Doubling: a double-length curve adds -ter / -der / -ther")
        absorb()
        i++
      }
    }

    if (i + 1 < n && (at(i) === "SH" || at(i) === "ZH") && at(i + 1) === "N" && cons[i + 1].vb.every((x) => x.weak) && ends(i + 1)) {
      stroke.endHook = "SHUN"
      rules.add("SHUN hook: a large final hook for -tion / -sion")
      absorb()
      i++
    }

    if (!stroke.endHook && at(i) === "N" && (ends(i) || (isTD(at(i + 1)) && ends(i + 1)))) {
      stroke.endHook = "N"
      rules.add("N hook: a small final hook")
      absorb()
    } else if (!stroke.endHook && isStraight && (at(i) === "F" || at(i) === "V") && ends(i)) {
      stroke.endHook = "F"
      rules.add("F/V hook on a straight stroke")
      absorb()
    }

    // Halving for a following T or D.
    if (isTD(at(i)) && ends(i) && !stroke.double && stroke.endHook !== "SHUN" && c !== "S" && c !== "Z") {
      const d = at(i) === "D"
      const loneUpR = stroke.code === "RU" && !strokes.length && !stroke.startHook && !stroke.startCircle
      // New Era: in a one-syllable word an unhooked light stroke halves for T only, a heavy one for D only.
      const thickens = d && ["M", "N", "L", "R"].includes(c)
      const allowed =
        version === "2000" || syllables > 1 || !!stroke.startHook || !!stroke.endHook || thickens || stroke.heavy === d
      if (!loneUpR && allowed) {
        stroke.half = true
        if (thickens && (c === "M" || c === "N")) stroke.heavy = true
        rules.add("Halving: a half-length stroke adds T or D")
        absorb()
      }
    }

    // Final circles and loops.
    if (isS(at(i))) {
      const between = cons[i].vb
      if (at(i + 1) === "T" && !cons[i + 1].vb.length && i + 1 === n - 1 && !tail.length) {
        stroke.endCircle = "ST"
        rules.add("ST: a small final loop")
        absorb()
        i++
      } else if (at(i + 1) === "T" && at(i + 2) === "R" && !cons[i + 1].vb.length && cons[i + 2].vb[0]?.sound === "ER" && i + 2 === n - 1 && !tail.length) {
        stroke.endCircle = "STR"
        rules.add("STR: a large final loop")
        absorb()
        i += 2
      } else if (isS(at(i + 1)) && i + 1 === n - 1 && !tail.length) {
        stroke.endCircle = "SES"
        rules.add("SES: a large circle")
        absorb()
        i++
      } else if (ends(i) || (i < n - 1 && !stroke.endHook && !between.some((x) => x.weak && x.sound === "ER"))) {
        stroke.endCircle = "S"
        rules.add("S/Z: a small circle")
        absorb()
      }
    }

    strokes.push(stroke)
    // Anything spoken before the next consonant is placed when that stroke is built.
  }

  const last = strokes[strokes.length - 1]
  if (last) last.after.push(...tail.filter((x) => !x.weak))
  for (const s of strokes) {
    s.before = strong(s.before)
    s.after = strong(s.after)
  }
  if (vowelsBefore(0).length && strokes[0]) rules.add("A vowel before the first consonant is written before the stroke")
  const first = strokes[0]
  const down = (code: string) => ["P", "B", "T", "D", "CH", "JH", "F", "V", "TH", "DH", "S", "Z", "SH", "ZH", "N", "RD", "HD"].includes(code)
  const head = first?.before[0]
  if (head?.mark === "I" && !head.triphone && down(first.code) && !first.startHook && !first.startCircle) {
    head.joined = true
    rules.add("Diphthong I joined to the start of the stroke")
  }
  const end = last?.after[last.after.length - 1]
  if (end && tail.includes(end) && !end.triphone && !last.endHook && !last.endCircle && !last.half) {
    if ((end.mark === "I" && last.code === "N") || ((end.mark === "OW" || end.mark === "U") && down(last.code))) {
      end.joined = true
      rules.add("Diphthong joined to the end of the stroke")
    }
  }
  if (strokes.some((s) => [...s.before, ...s.after].some((x) => x.triphone)))
    rules.add("Triphone: a tick on the diphthong sign adds a second vowel")
  return { strokes, rules: [...rules] }
}
