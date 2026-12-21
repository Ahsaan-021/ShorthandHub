import type { Vowel } from "./types"

export interface Consonant {
  c: string
  /** vowels spoken before this consonant (after the previous one) */
  vb: Vowel[]
}

type VowelSpec = Pick<Vowel, "place" | "mark" | "heavy">
const v = (place: 1 | 2 | 3, mark: Vowel["mark"], heavy = false): VowelSpec => ({ place, mark, heavy })

const VOWELS: Record<string, VowelSpec> = {
  AE: v(1, "dot"), AA: v(1, "dot", true), AO: v(1, "dash", true),
  EH: v(2, "dot"), EY: v(2, "dot", true), AH: v(2, "dash"), OW: v(2, "dash", true), ER: v(2, "dash"),
  IH: v(3, "dot"), IY: v(3, "dot", true), UH: v(3, "dash"), UW: v(3, "dash", true),
  AY: v(1, "I"), OY: v(1, "OI"), AW: v(3, "OW"), YUW: v(3, "U"),
}

// Unstressed schwa at the start or end of a word takes its place from the spelling.
const SCHWA: Record<string, VowelSpec> = {
  a: v(1, "dot"), e: v(2, "dot"), i: v(3, "dot"), o: v(1, "dash"), u: v(2, "dash"),
}

export function parseSounds(word: string, phones: string[]): { consonants: Consonant[]; tail: Vowel[] } {
  const consonants: Consonant[] = []
  let pending: Vowel[] = []
  const push = (c: string) => {
    consonants.push({ c, vb: pending })
    pending = []
  }

  for (let i = 0; i < phones.length; i++) {
    let base = phones[i].replace(/\d/g, "")
    const stress = phones[i].match(/\d/)?.[0]
    if (base === "Y" && phones[i + 1]?.startsWith("UW")) {
      base = "YUW"
      i++
    }
    // "figure", "failure": the y glide before a final -ure is not written as a stroke.
    if (base === "Y" && phones[i + 1] === "ER0") continue
    // "new", "due", "tune": standard British "yoo", which the American dictionary gives as "oo".
    if (base === "UW" && /^(N|T|D)$/.test(phones[i - 1] ?? "") && /ew|ue|u[b-df-hj-np-tv-z]/.test(word) && !/oo|ou|wo/.test(word)) base = "YUW"
    const spec = VOWELS[base]
    if (!spec) {
      push(base)
      continue
    }
    const weak = stress === "0" && (base === "AH" || base === "ER")
    let chosen = spec
    // "odd", "dog": a short o is a light dash, not the "ah"/"aw" sound.
    if ((base === "AA" || base === "AO") && /o/.test(word) && !/aw|au|oa|al|ough/.test(word)) chosen = v(1, "dash")
    if (weak && base === "AH") {
      const letter = i === 0 ? word[0] : i === phones.length - 1 ? word[word.length - 1] : ""
      if (SCHWA[letter]) {
        pending.push({ sound: base, ...SCHWA[letter], weak: false })
        continue
      }
    }
    const last = pending[pending.length - 1]
    // A vowel straight after a diphthong: one sign with a tick (triphone).
    if (last && !last.triphone && ["I", "OI", "OW", "U"].includes(last.mark)) last.triphone = true
    else pending.push({ sound: base, ...chosen, weak, stressed: stress === "1" })
    if (base === "ER") push("R")
  }
  return { consonants, tail: pending }
}

/** Rough spelling-to-sound fallback for words missing from the dictionary. */
export function guessSounds(word: string): string[] {
  const pairs: [RegExp, string][] = [
    [/^tion/, "SH AH0 N"], [/^ch/, "CH"], [/^sh/, "SH"], [/^th/, "TH"], [/^ph/, "F"], [/^ng/, "NG"], [/^ck/, "K"],
    [/^qu/, "K W"], [/^ee|^ea/, "IY1"], [/^oo/, "UW1"], [/^ai|^ay/, "EY1"], [/^oa/, "OW1"], [/^ou|^ow/, "AW1"],
    [/^c(?=[eiy])/, "S"], [/^c/, "K"], [/^a/, "AE1"], [/^e$/, ""], [/^e/, "EH1"], [/^[iy](?!$)/, "IH1"], [/^y$/, "IY0"],
    [/^i/, "IY1"], [/^o/, "OW1"], [/^u/, "AH1"], [/^j/, "JH"], [/^x/, "K S"], [/^q/, "K"],
  ]
  const out: string[] = []
  let rest = word.replace(/([b-df-hj-np-tv-z])\1/g, "$1")
  while (rest) {
    const hit = pairs.find(([re]) => re.test(rest))
    if (hit) {
      if (hit[1]) out.push(...hit[1].split(" "))
      rest = rest.replace(hit[0], "")
    } else {
      if (/[a-z]/.test(rest[0])) out.push(rest[0].toUpperCase())
      rest = rest.slice(1)
    }
  }
  return out
}
