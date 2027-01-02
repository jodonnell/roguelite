import type { GroupName } from "../../strings/orchestra"
import type { Line, Music, Written } from "../written"
import { higher } from "./legs"

/*
 * What makes one piece another for each lord that is fought to it: who has the tune, how
 * the low strings push, how fast it goes, and how far away the walls are. The notes stay.
 */

/** Who plays a line, and how many octaves above where it is written. */
type Voice = Readonly<{ group: GroupName; octaves: number }>

export type Color = Readonly<{
  /** Who has the tune while nobody else has it, and who has it at the next try. */
  solo: Voice
  again: Voice
  /** Somebody who goes along with the tune in the first part, more softly. */
  shadow?: Voice
  /** Who is heard to bite along with the low strings. */
  edge: Voice
  /** How much of each push is held, and how hard it bites, where 1 is as it is written. */
  holds?: number
  bites?: number
  /** How much faster it goes, and how much more of the hall is heard. */
  pace?: number
  far?: number
  /** Lines that are louder or softer than they are written. */
  levels?: Readonly<Record<string, number>>
}>

/** These push. All others sing, or are held. */
const PUSHES: ReadonlySet<string> = new Set(["low", "lowAbove", "edge"])
const SHADOW_LEVEL = 0.5
/** Whatever is held for as long as this isn't a push, but how it ends. */
const NO_PUSH = 2

const playedBy = ({ group, octaves }: Voice, line: Line): Line => ({
  ...line,
  group,
  notes: line.notes.map(([beat, note, ...rest]) => [
    beat,
    higher(note, octaves),
    ...rest,
  ]),
})

export const colored = (
  { lines, pace, far, ...music }: Music,
  /** Here the first part is over. */
  second: number,
  color: Color,
): Music => {
  const { solo, shadow, edge, holds = 1, bites = 1, levels = {} } = color
  const pushed = ([beat, note, beats, loud, how]: Written): Written =>
    beats >= NO_PUSH
      ? [beat, note, beats, loud, how]
      : [
          beat,
          note,
          beats * holds,
          loud,
          { ...how, bites: (how?.bites ?? 0.05) * bites },
        ]
  const voices: Readonly<Record<string, Voice>> = { solo, edge }
  const played = Object.entries<Line>(lines).map(([name, line]) => {
    const own = voices[name] ? playedBy(voices[name], line) : line
    const level = own.level * (levels[name] ?? 1)
    const notes = PUSHES.has(name) ? own.notes.map(pushed) : own.notes
    return [name, { ...own, level, notes }] as const
  })
  const along = {
    ...lines.solo,
    level: lines.solo.level * SHADOW_LEVEL,
    notes: lines.solo.notes.filter(([beat]) => beat < second),
  }
  return {
    ...music,
    pace: pace * (color.pace ?? 1),
    far: far * (color.far ?? 1),
    lines: {
      ...Object.fromEntries(played),
      ...(shadow && { shadow: playedBy(shadow, along) }),
    },
  }
}
