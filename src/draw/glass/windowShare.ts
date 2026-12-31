import { holdersOf } from "@/src/sim/hunter/hunter"
import { isLit } from "@/src/sim/candles/candles"
import type { Run } from "@/src/sim/state"

/*
 * By the light of The Dim Relation a room starts dark, and whoever falls gives a part of
 * its window back: a slice for each, around its middle, until all of it shines.
 */

/** How much of a window shines, and where it is. */
export type WindowLight = Readonly<{
  x: number
  y: number
  reach: number
  /** From 0 to 1, the way a clock goes round, from the foot of the window on. */
  share: number
}>

export const TURN = Math.PI * 2

/** How far around the window a place is, from 0 to 1, as seen from its middle. */
const wayRound = (x: number, y: number) => {
  // At the foot of the window it is 0, and it goes up on the left.
  const turn = Math.atan2(-x, y)
  return (turn < 0 ? turn + TURN : turn) / TURN
}

/** Whether a place, seen from the middle of the window, is in the part that shines. */
export const isInShare = (x: number, y: number, share: number): boolean =>
  share > 0 && wayRound(x, y) <= share

/** The part of all foes of the room that have fallen, those included that still come. */
export const shareOf = (run: Run): number => {
  const room = run.rooms[run.at]
  const { fallen, siege, color } = room
  if (color >= 1) return 1
  const waves = siege?.waves.reduce((sum, wave) => sum + wave.length, 0) ?? 0
  const left = holdersOf(room).length + waves + (siege?.coming.length ?? 0)
  const all = fallen.length + left
  return all === 0 ? 1 : fallen.length / all
}

export const isDim = (run: Run): boolean => isLit(run, "dimRelation")
