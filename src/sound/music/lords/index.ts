import type { Piece } from "../index"
import { type Color, colored } from "./colors"
import { PART } from "./legs"
import { pendulum, pendulumWays } from "./pendulum"
import { undertow, undertowWays } from "./undertow"

/*
 * To what each lord is fought: one of two pieces, in a color of its own. One of a pair is enough.
 */

const inColor = (
  music: typeof undertow,
  ways: typeof undertowWays | typeof pendulumWays,
  color: Color,
) => {
  const { solo, again } = color
  const times = 2 ** (again.octaves - solo.octaves)
  return {
    music: colored(music, PART * ways.bar, color),
    ...ways,
    swaps: { solo: { group: again.group, times } },
  } satisfies Piece
}
const restless = (color: Color) => inColor(undertow, undertowWays, color)
const heavy = (color: Color) => inColor(pendulum, pendulumWays, color)

export const lordPieces = {
  /** A bell on legs: a cello, and much of the deep and of the hall. */
  tollcrab: heavy({
    solo: { group: "cello", octaves: 0 },
    again: { group: "viola", octaves: 0 },
    edge: { group: "viola", octaves: 1 },
    far: 1.3,
  }),
  /** All is laid out in order: short bows, and a viola with good manners. */
  butlerfly: restless({
    solo: { group: "viola", octaves: 0 },
    again: { group: "violin", octaves: 1 },
    edge: { group: "cello", octaves: 0 },
    holds: 0.72,
    pace: 1.04,
  }),
  /** Two who never agree have one tune, an octave apart. */
  huffkin: restless({
    solo: { group: "cello", octaves: 0 },
    again: { group: "viola", octaves: 0 },
    shadow: { group: "violin", octaves: 1 },
    edge: { group: "viola", octaves: 1 },
  }),
  /** Somebody who can't sleep: a violin by itself, slow, in a wide and empty room. */
  insomniarch: restless({
    solo: { group: "violin", octaves: 1 },
    again: { group: "viola", octaves: 0 },
    edge: { group: "cello", octaves: 0 },
    holds: 1.3,
    bites: 1.8,
    pace: 0.93,
    far: 1.5,
    levels: { edge: 0.5 },
  }),
  /** Down and pillows: soft bows, and a viola. */
  eiderdowager: heavy({
    solo: { group: "viola", octaves: 0 },
    again: { group: "violin", octaves: 1 },
    edge: { group: "cello", octaves: 0 },
    holds: 1.12,
    bites: 2,
    far: 1.2,
    levels: { edge: 0.5, ticks: 0.8 },
  }),
  /** As high as a house: the tune is there on the ground floor, and under the roof. */
  tallboyar: heavy({
    solo: { group: "cello", octaves: 0 },
    again: { group: "viola", octaves: 0 },
    shadow: { group: "violin", octaves: 1 },
    edge: { group: "viola", octaves: 1 },
  }),
  /** Nobody is heavier: all of the celli have the tune, and take their time. */
  hundredwight: heavy({
    solo: { group: "celli", octaves: 0 },
    again: { group: "cello", octaves: 0 },
    edge: { group: "viola", octaves: 1 },
    pace: 0.92,
    levels: { low: 1.12 },
  }),
  /** He runs, over the roofs: a violin, and all of it is faster. */
  bridegone: restless({
    solo: { group: "violin", octaves: 1 },
    again: { group: "viola", octaves: 0 },
    edge: { group: "cello", octaves: 0 },
    holds: 0.85,
    pace: 1.1,
    far: 0.8,
  }),
  /** Short and dry, as if each stroke were a letter cut in stone. */
  stenotaph: heavy({
    solo: { group: "viola", octaves: 0 },
    again: { group: "cello", octaves: 0 },
    edge: { group: "violin", octaves: 2 },
    holds: 0.6,
    bites: 0.8,
    pace: 1.05,
    far: 0.75,
    levels: { ticks: 1.25 },
  }),
  /** Many pens at once: a violin scratches along far above the low bows. */
  notarantula: restless({
    solo: { group: "viola", octaves: 0 },
    again: { group: "cello", octaves: 0 },
    edge: { group: "violin", octaves: 2 },
    holds: 0.75,
    levels: { edge: 0.8 },
  }),
}

/** To which piece a lord is fought. */
export type LordPiece = keyof typeof lordPieces
