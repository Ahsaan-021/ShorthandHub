import { dictionary } from "cmu-pronouncing-dictionary"
import { Canvas, drawStrokes } from "./draw"
import { phraseAt } from "./phrases"
import { drawShortForm } from "./short-forms"
import { medialSigns } from "./medial"
import { guessSounds, parseSounds } from "./sounds"
import { buildWord } from "./affixes"
import type { Outline, Stroke, Version } from "./types"

export type { Outline, Version } from "./types"

export const MAX_WORDS = 150

const lexicon = dictionary as Record<string, string>

function label(s: Stroke): string {
  const names: Record<string, string> = { RU: "R↑", RD: "R↓", LU: "L", LD: "L↓", JH: "J", H: "H" }
  return [
    s.startCircle && s.startCircle !== "H" ? `${s.startCircle}○ ` : "",
    names[s.code] ?? s.code,
    s.startHook ? `+${s.startHook}` : "",
    s.double ? " (double)" : "",
    s.disjoin ? " (disjoined)" : "",
    s.semicircle ? " +W semicircle" : "",
    s.half ? " (half)" : "",
    s.endHook ? ` +${s.endHook} hook` : "",
    s.endCircle ? ` +${s.endCircle}○` : "",
  ].join("")
}

export function outlineFor(word: string, version: Version): Outline {
  const clean = word.toLowerCase()
  const empty = { word, sounds: "", strokes: [], rules: [], svg: "", width: 0, height: 0, line: 0 }

  const short = drawShortForm(clean, version)
  if (short) {
    return { ...empty, ...short, source: "short-form", rules: ["Short form: a fixed outline that is learned by heart"] }
  }

  const known = Object.hasOwn(lexicon, clean) ? lexicon[clean] : undefined
  const phones = known ? known.split(" ") : guessSounds(clean)
  const parsed = parseSounds(clean, phones)
  let { consonants, tail } = parsed
  // Initial com- / con- before another consonant is a light dot, not strokes.
  const prefix =
    /^co[mn][b-df-hj-np-tv-z]/.test(clean) && consonants.length > 2 && consonants[0].c === "K" && /^(M|N|NG)$/.test(consonants[1].c)
  if (prefix) consonants = consonants.slice(2)
  const medial = medialSigns(clean, consonants)
  consonants = medial.consonants
  const built = buildWord(clean, consonants, tail, version)
  const { strokes, rules, ingDot, selfCircle } = built
  tail = built.tail
  rules.push(...medial.rules)
  if (prefix) rules.unshift("com- / con-: a light dot before the first stroke")
  if (!strokes.length) return { ...empty, source: "unsupported", sounds: phones.join(" ") }

  const vowels = [...consonants.flatMap((c) => c.vb), ...tail]
  const place = (vowels.find((v) => v.stressed) ?? vowels[0])?.place ?? 2

  return {
    ...empty,
    ...drawStrokes(strokes, place, prefix, { ingDot, selfCircle }),
    source: known ? "rules" : "guess",
    sounds: phones.join(" "),
    strokes: strokes.map(label),
    rules,
  }
}

// Punctuation: the small joined cross is the full stop; ? and ! carry their own sign above it.
function punctuationOutline(mark: "." | "?" | "!"): Outline {
  const cv = new Canvas()
  cv.line([-3.6, -8], [1.6, -3], 1.3)
  cv.curve([1.6, -3], [5.5, 0.8], [-5.5, 0.8], [-1.6, -3], 1.3)
  cv.line([-1.6, -3], [3.6, -8], 1.3)
  if (mark === "?") {
    cv.curve([-3, -23], [-1, -28], [6, -26], [4, -21], 1.3)
    cv.curve([4, -21], [3, -18], [-1, -16], [0, -12], 1.3)
  }
  if (mark === "!") cv.line([0, -26], [0, -12], 1.3)
  const name = { ".": "Full stop: a small joined cross", "?": "Question mark: written above the small cross", "!": "Exclamation mark: an upright stroke above the small cross" }
  return { word: mark, sounds: "", source: "punctuation", strokes: [], rules: [name[mark]], ...cv.result(0) }
}

/** Names written as one contraction (New Era), longest first. */
const NAMES = ["united states of america", "united states", "united kingdom", "great britain", "new york city", "new york"].map((n) => n.split(" "))

export function convert(text: string, version: Version, phrasing = true) {
  const source = text.replace(/[’‘]/g, "'")
  const matches = [...source.matchAll(/[A-Za-z]+(?:'[A-Za-z]+)*/g)]
  const words = matches.map((m) => m[0])
  // Words may only be joined when nothing but spaces separates them.
  const joinable = matches.map((m, i) => i > 0 && /^[ \t]+$/.test(source.slice(matches[i - 1].index + words[i - 1].length, m.index)))
  const outlines: Outline[] = []
  let i = 0
  const punctuate = (last: number) => {
    const mark = /^\s*(\.(?!\d)|[?!])/.exec(source.slice(matches[last].index + words[last].length))?.[1]
    if (mark) outlines.push(punctuationOutline(mark as "." | "?" | "!"))
  }
  while (i < words.length && outlines.length < MAX_WORDS) {
    const name = version === "new-era" && NAMES.find((n) => n.every((w, k) => words[i + k]?.toLowerCase() === w && (k === 0 || joinable[i + k])))
    if (name) {
      const spoken = words.slice(i, i + name.length).join(" ")
      outlines.push({ ...outlineFor(name.join(" "), version), word: spoken, phrase: true })
      i += name.length
    } else {
      const phrase = phrasing ? phraseAt(words, i, joinable) : null
      outlines.push(phrase ? phrase.outline : outlineFor(words[i], version))
      i += phrase ? phrase.length : 1
    }
    punctuate(i - 1)
  }
  return { outlines, truncated: i < words.length }
}
