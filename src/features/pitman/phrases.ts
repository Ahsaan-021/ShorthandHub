import { drawStrokes } from "./draw"
import { phraseStroke } from "./short-forms"
import type { Outline, Stroke } from "./types"

// Phraseography: common word groups written without lifting the pen.
const PHRASES = [
  "i will be", "i have the", "you will be",
  "i am", "i can", "i will", "i have", "i do", "i think", "i shall", "i give",
  "you may", "you can", "you will", "you have",
  "will be", "can be", "shall be",
  "we have", "we can", "we will", "we may", "should be", "should have", "in this",
  "of the", "in the", "to the", "that the", "have the", "give the", "think the",
].map((p) => p.split(" "))

const tick = (code: string): Stroke => ({ code, heavy: false, before: [], after: [] })

/** "may" has no short form here: it is the M stroke inside a phrase. */
const strokeFor = (word: string) => (word === "may" ? tick("M") : phraseStroke(word))

function build(words: string[]) {
  const strokes: Stroke[] = []
  const rules = ["Phrasing: the words are joined in one outline; the first word keeps its position"]
  for (let i = 0; i < words.length; i++) {
    const word = words[i]
    if (i === 0 && word === "i") {
      const next = strokeFor(words[1])
      const short = !!next && ["K", "G", "M", "LU", "RU"].includes(next.code)
      strokes.push(tick("ITICK"))
      if (!short) strokes.push(tick("IUP"))
      rules.push(short ? "I: only the first half of the sign before K, G, M, L and upward R" : "I: the full sign joined")
      continue
    }
    const stroke = strokeFor(word)
    if (!stroke) return null
    if (word === "the") {
      // Tick "the": written downward, or upward where that makes a sharper angle.
      const prev = strokes[strokes.length - 1]?.code
      stroke.code = ["N", "NG", "K", "G", "M"].includes(prev ?? "") ? "THE_DOWN" : "THE_UP"
      if (prev === "T" || prev === "D" || prev === "DH" || prev === "TH") stroke.code = "THE_UP"
      rules.push("Tick the: a short tick on the end stands for the word the")
    }
    // "I am" keeps the first-place dot of "am", as in the reference outline.
    if (word === "am" && words[0] === "i") stroke.before = [{ sound: "AE1", place: 1, mark: "dot", heavy: false, weak: false }]
    strokes.push(stroke)
  }
  return { strokes, rules }
}

/** The longest phrase starting at words[at], if any. joinable[i] is false when punctuation precedes word i. */
export function phraseAt(words: string[], at: number, joinable: boolean[]): { length: number; outline: Outline } | null {
  for (const phrase of PHRASES) {
    if (!phrase.every((w, k) => words[at + k]?.toLowerCase() === w && (k === 0 || joinable[at + k]))) continue
    const built = build(phrase)
    if (!built) continue
    const place = ["you", "will", "we", "should"].includes(phrase[0]) ? 2 : 1
    return {
      length: phrase.length,
      outline: {
        word: words.slice(at, at + phrase.length).join(" "),
        phrase: true,
        sounds: "",
        source: "short-form",
        strokes: [],
        rules: built.rules,
        ...drawStrokes(built.strokes, place),
      },
    }
  }
  return null
}
