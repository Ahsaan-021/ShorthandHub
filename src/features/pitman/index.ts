import { dictionary } from "cmu-pronouncing-dictionary"
import { drawStrokes } from "./draw"
import { buildStrokes } from "./rules"
import { drawShortForm } from "./short-forms"
import { guessSounds, parseSounds } from "./sounds"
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
    s.half ? " (half)" : "",
    s.endHook ? ` +${s.endHook} hook` : "",
    s.endCircle ? ` +${s.endCircle}○` : "",
  ].join("")
}

export function outlineFor(word: string, version: Version): Outline {
  const clean = word.toLowerCase()
  const empty = { word, sounds: "", strokes: [], rules: [], svg: "", width: 0, height: 0 }

  const short = drawShortForm(clean)
  if (short) {
    return { ...empty, ...short, source: "short-form", rules: ["Short form: a fixed outline that is learned by heart"] }
  }

  const known = Object.hasOwn(lexicon, clean) ? lexicon[clean] : undefined
  const phones = known ? known.split(" ") : guessSounds(clean)
  const parsed = parseSounds(clean, phones)
  const { tail } = parsed
  let { consonants } = parsed
  // Initial com- / con- before another consonant is a light dot, not strokes.
  const prefix =
    /^co[mn][b-df-hj-np-tv-z]/.test(clean) && consonants.length > 2 && consonants[0].c === "K" && /^(M|N|NG)$/.test(consonants[1].c)
  if (prefix) consonants = consonants.slice(2)
  const { strokes, rules } = buildStrokes(consonants, tail, version)
  if (prefix) rules.unshift("com- / con-: a light dot before the first stroke")
  if (!strokes.length) return { ...empty, source: "unsupported", sounds: phones.join(" ") }

  const vowels = [...consonants.flatMap((c) => c.vb), ...tail]
  const stressed = phones.filter((p) => /\d/.test(p)).findIndex((p) => p.endsWith("1"))
  const place = (vowels[Math.max(stressed, 0)] ?? vowels[0])?.place ?? 2

  return {
    ...empty,
    ...drawStrokes(strokes, place, prefix),
    source: known ? "rules" : "guess",
    sounds: phones.join(" "),
    strokes: strokes.map(label),
    rules,
  }
}

export function convert(text: string, version: Version) {
  const words = text.replace(/[’‘]/g, "'").match(/[A-Za-z]+(?:'[A-Za-z]+)*/g) ?? []
  return { outlines: words.slice(0, MAX_WORDS).map((w) => outlineFor(w, version)), truncated: words.length > MAX_WORDS }
}
