// Two signs that replace a medial consonant and ride on the vowel after it:
// dot H (compound words that join badly with a Hay stroke) and the medial W semicircle.
import type { Consonant } from "./sounds"

const DOT_H_WORDS = new Set([
  "blackheath", "loophole", "pinhole", "apprehend", "apprehension", "reprehend", "philharmonic",
  "unwholesome", "unhappy", "unhealthy", "unharness", "unheard", "unhurt", "alcohol", "perhaps",
  "mishap", "vehicle", "dehumanise", "upholster", "grasshopper", "diehard", "firehose", "exhale",
  "exhume", "uphill",
])
const DOT_H_ENDINGS = /^[a-z'-]{3,}(hall|handed|head|hearted|hill|hog|hold|hole|hood|horse|hook|horn|hound|hawk|house)s?$/
const SEMICIRCLE_W = /^(sandwich|bewilder|memoir)/

export function medialSigns(word: string, consonants: Consonant[]): { consonants: Consonant[]; rules: string[] } {
  const sign = SEMICIRCLE_W.test(word) ? "W" : DOT_H_WORDS.has(word) || DOT_H_ENDINGS.test(word) ? "HH" : null
  // Never used for the first or last consonant: a stroke must follow to carry the sign.
  const at = sign ? consonants.findIndex((x, i) => x.c === sign && i > 0 && i < consonants.length - 1) : -1
  const vowel = at > 0 ? consonants[at + 1].vb[0] : undefined
  if (!vowel) return { consonants, rules: [] }
  const rest = consonants[at + 1]
  const marked = { ...vowel, weak: false, next: true, ...(sign === "W" ? { semi: true } : { aspirate: true }) }
  const merged = { c: rest.c, vb: [...consonants[at].vb, marked, ...rest.vb.slice(1)] }
  return {
    consonants: [...consonants.slice(0, at), merged, ...consonants.slice(at + 2)],
    rules: [sign === "W" ? "W: a small semicircle in the vowel's place" : "H: a dot beside the vowel that follows it"],
  }
}
