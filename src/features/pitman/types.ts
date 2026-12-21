export type Version = "new-era" | "2000"

export interface Vowel {
  sound: string
  place: 1 | 2 | 3
  mark: "dot" | "dash" | "I" | "OI" | "OW" | "U"
  heavy: boolean
  /** unstressed schwa: omitted inside a word */
  weak: boolean
}

export type Hook = "R" | "L" | "N" | "F" | "SHUN" | "W" | "Y"
export type Circle = "S" | "SW" | "SES" | "ST" | "STR" | "H"

export interface Stroke {
  code: string
  heavy: boolean
  half?: boolean
  double?: boolean
  startHook?: Hook
  endHook?: Hook
  startCircle?: Circle
  endCircle?: Circle
  /** vowels read before / after this stroke */
  before: Vowel[]
  after: Vowel[]
}

export interface Outline {
  word: string
  sounds: string
  /** "short-form": fixed form. "rules": built from dictionary sounds. "guess": sounds guessed from spelling. */
  source: "short-form" | "rules" | "guess" | "unsupported"
  strokes: string[]
  rules: string[]
  svg: string
  width: number
  height: number
}
