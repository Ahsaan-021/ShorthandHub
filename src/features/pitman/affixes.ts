import { buildStrokes } from "./rules"
import type { Consonant } from "./sounds"
import type { Stroke, Version, Vowel } from "./types"

// Prefixes and suffixes: New Era theory chapters 18 to 20 at long-live-pitmans-shorthand.org.uk.

const apart = (code: string, extra: Partial<Stroke> = {}): Stroke => ({
  code,
  heavy: false,
  disjoin: true,
  before: [],
  after: [],
  ...extra,
})

/** Contracted suffixes: spelling, how many consonants they replace, and the disjoined sign. */
const SUFFIXES: [RegExp, string[], () => Stroke, string][] = [
  [/logical(ly)?$/, ["L", "JH", "K", "L"], () => apart("JH", { heavy: true }), "-logical: a disjoined J"],
  [/(less|lous)ness$/, ["L", "S", "N", "S"], () => apart("LU", { endCircle: "S" }), "-lessness: a disjoined L with a circle"],
  [/fulness$/, ["F", "L", "N", "S"], () => apart("F", { endCircle: "S" }), "-fulness: a disjoined F with a circle"],
  [/mentality$/, ["M", "N", "T", "L", "T"], () => apart("T"), "-mentality: a disjoined T"],
]

const startsWith = (list: Consonant[], codes: string[]) => codes.every((c, i) => list[i]?.c === c)

export function buildWord(word: string, cons: Consonant[], tail: Vowel[], version: Version) {
  let consonants = cons
  let selfCircle = false
  let head: Stroke | null = null
  const notes: string[] = []
  let detachHead = false
  const opts = { wh: /^wh(?!o)/.test(word) }

  if (/^self./.test(word) && startsWith(consonants, ["S", "L", "F"]) && consonants.length > 3) {
    consonants = consonants.slice(3)
    selfCircle = true
    notes.push("self-: a small circle written first")
  } else if (/^magn[aei]/.test(word) && startsWith(consonants, ["M", "G", "N"]) && consonants.length > 3) {
    consonants = consonants.slice(3)
    head = apart("M", { disjoin: false })
    notes.push("magna- / magne- / magni-: a disjoined M")
  } else if (/^(inter|intro)./.test(word) && startsWith(consonants, ["N", "T"]) && consonants.length > 3) {
    consonants = consonants.slice(consonants[2]?.c === "R" ? 3 : 2)
    head = apart("N", { disjoin: false, double: true })
    notes.push("inter- / intro-: a doubled N")
  } else if (/^ant[ie]./.test(word) && startsWith(consonants, ["N", "T"]) && consonants.length > 2) {
    consonants = consonants.slice(2)
    head = apart("N", { disjoin: false, half: true, before: consonants.length ? cons[0].vb : [] })
    notes.push("anti- / ante-: a halved N")
  } else if (/^trans./.test(word) && startsWith(consonants, ["T", "R"])) {
    const at = consonants.findIndex((c, i) => i > 1 && c.c === "N")
    if (at > 0 && ["P", "M", "L"].includes(consonants[at + 2]?.c ?? "") && consonants[at + 1]?.c === "S") {
      consonants = consonants.filter((_, i) => i !== at)
      notes.push("trans-: the N is left out")
    }
  }

  if (/^accom./.test(word) && startsWith(consonants, ["K", "M"]) && consonants.length > 2) {
    // accom-: a K stroke; it is joined only in accommodate and accomplish.
    head = apart("K", { disjoin: false, before: consonants[0].vb })
    consonants = consonants.slice(2)
    detachHead = !/^accom(mod|plish)/.test(word)
    notes.push("accom-: a K stroke")
  } else if (/^for(?![e])[b-df-hj-np-tv-z]/.test(word) && startsWith(consonants, ["F", "R"]) && consonants.length > 2) {
    head = apart("F", { disjoin: false, startHook: "R", after: [{ sound: "AO", place: 1, mark: "dash", heavy: false, weak: false }] })
    consonants = consonants.slice(2)
    notes.push("for-: the hooked FR stroke")
  } else if (/^fore./.test(word) && startsWith(consonants, ["F", "R"])) {
    consonants = consonants.map((c, i) => (i === 1 ? { ...c, vb: [{ sound: "AO", place: 2, mark: "dash", heavy: true, weak: false }] } : c))
    notes.push("fore-: F and R written in full")
  }

  let suffix: Stroke | null = null
  let end = tail
  const last3 = consonants.slice(-3).map((c) => c.c).join(" ")
  const last2 = consonants.slice(-2).map((c) => c.c).join(" ")
  if (/(ward|wart|wort|yard)s?$/.test(word) && /^(W|Y) R (D|T)( Z| S)?$/.test(last3) && consonants.length > 3) {
    const from = consonants.length - 3
    end = consonants[from].vb.filter((v) => !v.weak)
    suffix = apart(consonants[from].c, { disjoin: false, half: true })
    consonants = consonants.slice(0, from)
    notes.push("-ward / -yard: a halved W or Y, the R is left out")
  } else if (/.{2,}ship$/.test(word) && !/(worship|fellowship|apostleship)$/.test(word) && last2 === "SH P" && consonants.length > 2) {
    const from = consonants.length - 2
    end = consonants[from].vb.filter((v) => !v.weak)
    consonants = consonants.slice(0, from)
    suffix = apart("SH", { disjoin: /(d|t|b)er?ship$|tship$/.test(word) })
    notes.push("-ship: an SH stroke without vowels")
  } else if (/.{3,}mental(ly)?$/.test(word) && consonants.map((c) => c.c).join(" ").endsWith("M N T L")) {
    const from = consonants.length - 4
    end = consonants[from].vb.filter((v) => !v.weak)
    consonants = consonants.slice(0, from)
    suffix = apart("M", { half: true, endHook: "N" })
    notes.push("-mental / -mentally: a disjoined MNT")
  }
  for (const [spelling, codes, sign, note] of SUFFIXES) {
    const from = consonants.length - codes.length
    if (!suffix && spelling.test(word) && from > 0 && startsWith(consonants.slice(from), codes)) {
      end = consonants[from].vb.filter((v) => !v.weak)
      consonants = consonants.slice(0, from)
      suffix = sign()
      notes.push(note)
      break
    }
  }

  // -lity / -rity: the stroke before the ending is disjoined; the L or R is not written.
  let detach = false
  if (!suffix && /[^uo]([aei]l|[ae]r)ity$/.test(word) && !/iority$/.test(word)) {
    const from = consonants.length - 2
    const ending = consonants.slice(from)
    if (from >= 2 && (ending[0].c === "L" || ending[0].c === "R") && ending[1].c === "T") {
      consonants = consonants.slice(0, from)
      end = []
      detach = true
    }
  }

  // -ing: a dot replaces stroke Ing where the stroke would join badly.
  let ingDot = false
  let built = buildStrokes(consonants, end, version, opts)
  const last = consonants[consonants.length - 1]
  if (!suffix && /ing$/.test(word) && last?.c === "NG" && last.vb.length && consonants.length > 1) {
    const before = consonants.slice(0, -1)
    // The vowel of "ing" itself is carried by the dot; "ping" is not a suffix.
    const rest = last.vb.slice(0, -1)
    if (rest.length || before.some((c) => c.vb.length)) {
      const trial = buildStrokes(before, rest, version, opts)
      const s = trial.strokes[trial.strokes.length - 1]
      if (s && (["P", "T", "CH", "HD"].includes(s.code) || s.half || s.endHook || s.endCircle === "ST" || s.endCircle === "STR")) {
        built = trial
        ingDot = true
        notes.push("-ing: a dot at the end of the outline")
      }
    }
  }

  const strokes = built.strokes
  if (detach && strokes.length > 1) {
    strokes[strokes.length - 1].disjoin = true
    notes.push("-lity / -rity: the last stroke is disjoined")
  }
  if (head) {
    if ((head.code === "M" || detachHead) && strokes.length) strokes[0].disjoin = true
    strokes.unshift(head)
  }
  if (suffix) strokes.push(suffix)
  return { strokes, rules: [...notes, ...built.rules], ingDot, selfCircle, tail: end }
}
