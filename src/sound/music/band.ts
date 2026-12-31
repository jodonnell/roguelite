import { subs, type Talk, talks } from "./basses"
import {
  breaks,
  buildUp,
  calmDrums,
  fallingApart,
  type Groove,
  landings,
  rides,
  rolls,
} from "./drums"
import { ripples, stabs, tune } from "./hooks"
import type { HitName } from "./kit"
import { between, type Line, type Part, type Piece } from "./piece"

/*
 * Who plays a piece of the castle, and when. The pieces differ in what they are
 * given: their tunes, their breaks, their basses and what the hook is played on.
 */

type Band = Readonly<{
  chords: Piece["chords"]
  hook: Line
  /** A second tune, over the hook once the room has its color or the fight is hard. */
  over: Line
  /** What the hook is played on in a fight, and how loud that is. */
  lead: readonly [HitName, number]
  /** What it is played on once the room is won, and in the calm. */
  soft: readonly [HitName, number]
  /** What plays the chords in a fight, and at which steps. */
  stab: readonly [HitName, number, readonly string[]]
  /** In which order the notes of the chords ripple. */
  ripple: readonly number[]
  basses: readonly Line[]
  /** What the bass plays while there is peace. */
  ground: Line
  words: readonly Talk[]
  grooves: readonly Groove[]
  brightGrooves: readonly Groove[]
  roll: readonly [string, string, string, string]
  ride: string
}>

/** Of three times eight bars, the hook is silent in the last: the bass has those. */
const inHook = (bar: number) => bar % 24 < 16
const inAnswer = (bar: number) => !inHook(bar)

export const bandOf = (band: Band): Part[] => {
  const { chords, hook, over, lead, soft, stab, ripple, basses } = band
  return [
    breaks(band.grooves, ({ phase }) => (phase === "drop" ? 1 : 0)),
    breaks(
      band.brightGrooves,
      ({ phase }) => (phase === "bright" ? 0.8 : 0),
      // Every now and then the drums let the others play alone.
      (bar) => bar % 24 < 20,
    ),
    rolls(band.roll),
    rides(band.ride),
    calmDrums(0.8),
    buildUp,
    landings,
    fallingApart(band.grooves[0]),
    subs(basses),
    subs([band.ground], ({ phase, color }) =>
      phase === "bright" ? 0.85 : phase === "calm" ? 0.6 + 0.2 * color : 0,
    ),
    talks(basses, band.words, ({ phase, force }) =>
      phase === "drop" ? 0.78 + 0.22 * force : 0,
    ),
    tune({
      name: "hook",
      on: lead[0],
      line: hook,
      loud: lead[1],
      heard: ({ phase }) => (phase === "drop" ? 1 : 0),
      plays: inHook,
    }),
    tune({
      name: "second tune",
      on: "musicBox",
      line: over,
      loud: 0.3,
      side: 0.3,
      rings: 2,
      heard: ({ phase, color, force }) =>
        phase === "bright"
          ? 0.8
          : phase === "drop"
            ? Math.max(between(0.3, 0.8)(color), between(0.5, 0.9)(force))
            : 0,
      plays: (bar) => bar % 16 >= 8,
    }),
    tune({
      name: "soft hook",
      on: soft[0],
      line: hook,
      loud: soft[1],
      heard: ({ phase }) => (phase === "bright" ? 1 : 0),
    }),
    tune({
      name: "half forgotten",
      on: "musicBox",
      line: hook,
      loud: 0.55,
      rings: 3,
      heard: ({ phase, color }) => (phase === "calm" ? 0.7 + 0.3 * color : 0),
      // Two bars of it, and two in which it is thought of.
      plays: (bar) => bar % 4 < 2,
    }),
    stabs(chords, stab[2], {
      name: "stabs",
      on: stab[0],
      loud: stab[1],
      side: -0.2,
      heard: ({ phase, force }) =>
        phase === "drop" ? 0.4 + between(0.1, 0.5)(force) * 0.6 : 0,
    }),
    stabs(chords, ["x..............."], {
      name: "panes",
      on: "choir",
      loud: 0.21,
      rings: 7.4,
      heard: ({ phase, color }) =>
        phase === "bright" ? 1 : phase === "calm" ? 0.6 + 0.3 * color : 0,
    }),
    ripples(chords, ripple, {
      name: "ripples",
      on: "musicBox",
      loud: 0.22,
      part: 2,
      heard: ({ phase, color }) =>
        phase === "bright" ? 1 : phase === "calm" ? between(0.4, 1)(color) : 0,
    }),
    ripples(chords, ripple, {
      name: "answer",
      on: "harpsichord",
      loud: 0.13,
      part: 2,
      heard: ({ phase }) => (phase === "drop" ? 1 : 0),
      plays: inAnswer,
    }),
  ]
}
