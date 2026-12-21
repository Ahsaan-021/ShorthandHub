export type Version = "new-era" | "2000"

export interface Vowel {
  sound: string
  place: 1 | 2 | 3
  mark: "dot" | "dash" | "I" | "OI" | "OW" | "U"
  heavy: boolean
  /** unstressed schwa: omitted inside a word */
  weak: boolean
  stressed?: boolean
  /** a further vowel follows the diphthong: a tick is added to its sign */
  triphone?: boolean
  /** diphthong written joined to the start or end of the outline */
  joined?: boolean
  /** written against the following stroke (it follows a dot H or medial W) */
  next?: boolean
  /** a dot H is written beside this sign */
  aspirate?: boolean
  /** a medial W semicircle stands in place of this sign */
  semi?: boolean
}

export type Hook = "R" | "L" | "N" | "F" | "SHUN" | "W" | "Y"
export type Circle = "S" | "SW" | "SES" | "ST" | "STR" | "H"

export interface Stroke {
  code: string
  heavy: boolean
  half?: boolean
  double?: boolean
  startHook?: Hook
  /** enlarged initial hook: WH, KW, GW */
  bigHook?: boolean
  /** small right semicircle before the stroke, standing for an initial W */
  semicircle?: boolean
  /** written apart from the stroke before it (contracted suffixes and prefixes) */
  disjoin?: boolean
  /** written through the stroke before it (intersected contractions) */
  cross?: boolean
  endHook?: Hook
  startCircle?: Circle
  endCircle?: Circle
  /** vowels read before / after this stroke */
  before: Vowel[]
  after: Vowel[]
}

export interface Outline {
  word: string
  /** two or more words written as one outline */
  phrase?: boolean
  sounds: string
  /** "short-form": fixed form. "rules": built from dictionary sounds. "guess": sounds guessed from spelling. */
  source: "short-form" | "punctuation" | "rules" | "guess" | "unsupported"
  strokes: string[]
  rules: string[]
  svg: string
  width: number
  height: number
  /** distance of the ruled line from the top of the drawing */
  line: number
}
