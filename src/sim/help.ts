import { harmBy } from "./candles/candles"
import type { Run } from "./state"

/** An easier way, for those who want one. It can change in the middle of a run. */
export type Help = Readonly<{
  /** The part of its harm that a hit still does. */
  harm: number
  /** How fast foes are, and all that they throw, as a part of what they were. */
  pace: number
}>

export const NO_HELP: Help = { harm: 1, pace: 1 }

/** Each part of the castle further in lets everything hit harder by this part. */
const HARDER_EACH = 0.12
/** But for the lords, each of whom is as strong as its place in the castle asks for. */
const hardnessOf = ({ part, at, castle }: Run) =>
  at === castle.boss ? 1 : 1 + part * HARDER_EACH

/** What a hit of this much takes from the hero. It is never nothing. */
export const harmOf = (run: Run, damage: number): number =>
  Math.ceil(
    damage * run.help.harm * harmBy(run.candles.lit.length) * hardnessOf(run),
  )

/**
 * Whether foes think in this step. Slower ones do so in only some steps, and count
 * their time in those, but they move a little in each. One that is there only in
 * `every` second step has its turns among those.
 */
export const isTurnOfFoes = ({ help, step }: Run, every = 1): boolean => {
  const now = Math.floor(step / every)
  return Math.floor(now * help.pace) !== Math.floor((now - 1) * help.pace)
}

/** Moves something by a part of its speed, which it keeps unless it was stopped. */
export const moveSlowed = <Result>(
  body: { vx: number; vy: number },
  pace: number,
  move: () => Result,
): Result => {
  const { vx, vy } = body
  body.vx *= pace
  body.vy *= pace
  const result = move()
  if (body.vx !== 0) body.vx = vx
  if (body.vy !== 0) body.vy = vy
  return result
}
