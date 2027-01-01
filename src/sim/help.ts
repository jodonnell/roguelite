import { harmBy, sturdinessBy } from "./candles/candles"
import { byBoldness } from "./climb"
import { mettleOf } from "./mettle"
import type { Run } from "./state"
import { kindOf } from "./stepFoes"

/** An easier way, for those who want one. It can change in the middle of a run. */
export type Help = Readonly<{
  /** The part of its harm that a hit still does. */
  harm: number
  /** How fast foes are, and all that they throw, as a part of what they were. */
  pace: number
}>

export const NO_HELP: Help = { harm: 1, pace: 1 }

/** So many times as much all hurts in the last rooms before the boss. */
const BOLD_HARM = 1.6

/** How much more all hurts by the rage of a boss that is there. */
const furyIn = ({ rooms, at }: Run): number =>
  Math.max(1, ...rooms[at].foes.map((foe) => kindOf(foe.kind).fury?.(foe) ?? 1))

/**
 * Neither rage nor boldness makes a hit take more than this part of all its health
 * from the hero, or the frail ones would fall at once.
 */
const MOST_PART = 0.6

/** What a hit of this much takes from the hero. It is never nothing. */
export const harmOf = (run: Run, damage: number): number => {
  const { help, candles, stats } = run
  const { boldness } = run.rooms[run.at]
  const bold = byBoldness(boldness, 1, BOLD_HARM) * mettleOf(run).harm
  const harder = damage * furyIn(run) * bold
  const most = Math.max(damage, stats.health * MOST_PART)
  const harm = Math.min(harder, most)
  return Math.ceil(harm * help.harm * harmBy(candles.lit.length))
}

/**
 * What a hit of this much takes from a foe. It is told as if it were all, and the
 * phases of bosses stay where they are.
 */
export const lossOf = (run: Run, damage: number): number =>
  damage / sturdinessBy(run.candles.lit.length) / mettleOf(run).toughness

/**
 * Whether foes think in this step. Slower ones do so in only some steps, and count
 * their time in those, but they move a little in each. One that is there only in
 * `every` second step has its turns among those.
 */
export const isTurnOfFoes = (run: Run, every = 1): boolean =>
  turnOfFoes(run, every) !== turnOfFoes(run, every, 1)

/** Which of their turns this is, or was so many steps ago. */
export const turnOfFoes = ({ help, step }: Run, every = 1, ago = 0): number =>
  Math.floor((Math.floor(step / every) - ago) * help.pace)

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
