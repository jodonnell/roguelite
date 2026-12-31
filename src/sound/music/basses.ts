import { isGap } from "./drums"
import type { HitName } from "./kit"
import { type Line, type Moment, type Mood, noteAt, type Part } from "./piece"

/*
 * What is felt, and what growls. The two play the same notes, and only the sub goes
 * below 120 hertz.
 */

type Heard = Part["heard"]
const inDrop: Heard = ({ phase }) => (phase === "drop" ? 1 : 0)

const lineAt = (lines: readonly Line[], bar: number) =>
  lines[Math.floor(bar / 8) % lines.length]

/** The lowest notes, held as long as they are written. */
export const subs = (
  lines: readonly Line[],
  heard: Heard = inDrop,
  loud = 0.8,
): Part => ({
  name: "sub",
  heard,
  play(stage, at, moment, share) {
    if (isGap(moment)) return
    const note = noteAt(lineAt(lines, moment.bar), moment)
    if (!note) return
    const { pitch, steps } = note
    const seconds = steps * moment.pace - 0.03
    stage.hit(at, "sub", "sub", { loud: loud * share, pitch, seconds })
  },
})

/** What the bass says, by the marks of a bar: it talks in the gaps of the drums. */
const SAYS: Readonly<Record<string, HitName>> = {
  y: "growl",
  w: "snarl",
  c: "chew",
  b: "bite",
  r: "rip",
  m: "reese",
}
const LOUD: Readonly<Record<string, number>> = {
  y: 0.62,
  w: 0.62,
  c: 0.6,
  b: 0.58,
  r: 0.42,
  m: 0.46,
}

/** Four bars of marks: the same letter goes on until "." or another one. */
export type Talk = readonly [string, string, string, string]

/** How many steps it is until the next mark. */
const lengthOf = (talk: Talk, { bar, step }: Pick<Moment, "bar" | "step">) => {
  const all = talk.join("")
  const from = (bar % 4) * 16 + step
  let to = from + 1
  while (to < all.length && all[to] === "-") to += 1
  return to - from
}

/** The pitch that the sub has at this step, which may have begun long before. */
const pitchAt = (line: Line, bar: number, step: number): number | null => {
  for (let back = 0; back < 32; back += 1) {
    const place = bar * 16 + step - back
    if (place < 0) return null
    const at = { bar: Math.floor(place / 16), step: place % 16 }
    const note = noteAt(line, at)
    if (note) return note.pitch
  }
  return null
}

/** The bass that answers the drums. It has other words every eight bars. */
export const talks = (
  lines: readonly Line[],
  words: readonly Talk[],
  heard: (mood: Mood) => number = inDrop,
  loud = 1,
): Part => ({
  name: "growl",
  heard,
  play(stage, at, moment, share) {
    if (isGap(moment)) return
    const { bar, step, pace } = moment
    const talk = words[Math.floor(bar / 8) % words.length]
    const mark = talk[bar % 4][step]
    const name = SAYS[mark]
    if (!name) return
    const low = pitchAt(lineAt(lines, bar), bar, step)
    if (low === null) return
    // It growls an octave up if the sub is very low, as small speakers begin there.
    const pitch = low < 50 ? low * 2 : low
    const seconds = lengthOf(talk, moment) * pace - 0.012
    const hard = LOUD[mark] * loud * share
    stage.hit(at, "bass", name, { loud: hard, pitch, seconds })
  },
})
