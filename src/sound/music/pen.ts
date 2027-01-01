import type { Written } from "./written"

/*
 * A pen for whole pieces. A melody is written as words such as "D4:2 Eb4:1 -:3": a note and
 * its beats, where "-" is silence. How loud it is comes from a curve over the whole piece.
 */

type How = NonNullable<Written[4]>

/** How loud it is at these beats. In between it goes evenly from one to the next. */
export type Way = readonly (readonly [beat: number, loud: number])[]

const loudAt = (way: Way, beat: number): number => {
  const next = way.findIndex(([at]) => at >= beat)
  if (next < 0) return way[way.length - 1][1]
  if (next === 0) return way[0][1]
  const [[from, before], [to, after]] = [way[next - 1], way[next]]
  return before + ((after - before) * (beat - from)) / (to - from)
}

type Hand = Readonly<{
  /** How the first note after a silence begins, and how the last one ends. */
  starts?: How
  ends?: How
  /** What goes for each note. */
  all?: How
  /** How much each note swells in its middle. */
  swell?: number
  /** What is left of the last note before a silence, when the bow is lifted. */
  leaves?: number
}>

/** On the same pitch the bow turns, or nobody would hear the second note. */
const AGAIN: How = { bites: 0.08, lifts: 0.1 }
const MOST_TURNS = 7

/** A melody in one breath after the other, each bound in itself. */
export const sing = (
  from: number,
  text: string,
  way: Way,
  { starts, ends, all, swell = 0.14, leaves = 0.12 }: Hand = {},
): Written[] => {
  const words = text.split(" ").map((word) => {
    const [note, beats] = word.split(":")
    return { note, beats: Number(beats) }
  })
  const written: Written[] = []
  let beat = from
  for (const [i, { note, beats }] of words.entries()) {
    const at = beat
    beat += beats
    if (note === "-") continue
    const isFirst = (words[i - 1]?.note ?? "-") === "-"
    const isLast = (words[i + 1]?.note ?? "-") === "-"
    const isSame = words[i - 1]?.note === note
    const turns = Math.max(2, Math.min(MOST_TURNS, Math.round(beats / 1.4) + 1))
    const loud = Array.from({ length: turns }, (_, nth) => {
      const part = nth / (turns - 1)
      const swells = 1 + swell * Math.sin(Math.PI * part)
      const stays = isLast && part === 1 ? leaves : 1
      return loudAt(way, at + part * beats) * swells * stays
    })
    const how: How = {
      ...(isFirst ? { bites: 0.8, ...starts } : isSame ? AGAIN : BOUND),
      ...all,
      ...(isLast ? { lifts: 0.9, ...ends } : {}),
    }
    written.push([at, note, beats, loud, how])
  }
  return written
}
const BOUND: How = { isBound: true }

type Strokes = Readonly<{
  from: number
  to: number
  /** A stroke comes every so many beats, and is held for this part of that. */
  every: number
  holds?: number
  /** From these beats on, which notes go around: "G3 D4". */
  tones: readonly (readonly [beat: number, notes: string])[]
  /** How heavy each stroke is, going around from the start. At 0 there is none. */
  weights?: readonly number[]
  way: Way
  how?: How
}>

/** A stroke has a tongue, and not a stick: it bites, and is held then. */
const STROKE: How = { bites: 0.05, lifts: 0.08, trembles: 0.25 }
const GRAIN = 1e-6

/** Repeated notes, each with a bow of its own. */
export const strokes = ({
  from,
  to,
  every,
  holds = 0.7,
  tones,
  weights = [1],
  way,
  how,
}: Strokes): Written[] => {
  const stroke = { ...STROKE, ...how }
  const around = tones.map(([since, notes]) => ({
    since,
    notes: notes.split(" "),
  }))
  const written: Written[] = []
  let now = 0
  for (let i = 0; i < Math.round((to - from) / every); i += 1) {
    const beat = from + i * every
    while (around[now + 1]?.since <= beat + GRAIN) now += 1
    const loud = loudAt(way, beat) * weights[i % weights.length]
    if (loud <= 0) continue
    const { since, notes } = around[now]
    const nth = Math.round((beat - Math.max(since, from)) / every)
    const fades = [loud, loud * 0.8, loud * 0.3]
    written.push([
      beat,
      notes[nth % notes.length],
      every * holds,
      fades,
      stroke,
    ])
  }
  return written
}

export const MINOR = ["C", "D", "Eb", "F", "G", "A", "Bb"]
export const MAJOR = ["C", "D", "E", "F#", "G", "A", "B"]

/** The same words, so many steps up or down in a key. */
export const moved = (text: string, steps: number, key = MINOR): string =>
  text
    .split(" ")
    .map((word) => {
      const [note, beats] = word.split(":")
      if (note === "-") return word
      const nth = key.indexOf(note.slice(0, -1))
      if (nth < 0) throw new Error(`There is no ${note} in this key`)
      const all = nth + Number(note.at(-1)) * key.length + steps
      const name = key[all % key.length]
      return `${name}${Math.floor(all / key.length)}:${beats}`
    })
    .join(" ")
