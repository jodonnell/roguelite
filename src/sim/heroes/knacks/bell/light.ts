import { daze, stunOf } from "@/src/sim/champions/bearing"
import { CHAMPION_WEIGHT, isAtTrick } from "@/src/sim/champions/champion"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { BellguardKnack } from "@/src/sim/heroes/knacks/bellguard"

/*
 * What all that the bellguard does with his bell has in common: the light that he
 * gets from what he catches, and how foes are stunned.
 */

export type Place = Readonly<{ x: number; y: number }>

/** As much light as he can hold. Each is one toll of the bell. */
export const MOST_TOLLS = 3
/** For how long it lasts, after the last that he got. */
export const TOLL_STEPS = 480

/** What is too heavy to be stunned for long loses its strike all the same. */
export const STEADY_WEIGHT = 5
const STEADY_STUN_STEPS = 28
const STUN_PUSH = 9

export const middleOf = ({
  x,
  y,
  height,
}: Place & { height: number }): Place => ({ x, y: y - height / 2 })

export const tell = (run: Run, what: string, force: number, at?: Place) => {
  const { x, y } = at ?? middleOf(run.hero)
  run.events.push({ type: "knack", hero: "bellguard", what, force, x, y })
}

/** The bell has caught something, and rings on. */
export const gain = (state: BellguardKnack, run: Run) => {
  state.tolls = Math.min(MOST_TOLLS, state.tolls + 1)
  state.tollSteps = TOLL_STEPS
  tell(run, `toll ${state.tolls}`, 0)
}

/** How fast something that is this fast makes a foe. A crown weighs a lot. */
export const speedOf = ({ reign }: Foe, speed: number) =>
  reign ? speed / CHAMPION_WEIGHT : speed

export const stun = (foe: Foe, from: Place, steps: number) => {
  if (isAtTrick(foe)) return
  const { weight, isBoss } = kindOf(foe.kind)
  if (weight >= STEADY_WEIGHT) {
    const most = stunOf(foe, Math.min(steps, STEADY_STUN_STEPS))
    foe.stunSteps = Math.max(foe.stunSteps, most)
    foe.vx = 0
    if (foe.mood === "strike") setMood(foe, "rest")
    // It gives up its turn. Those that need none only hold their breath.
    if (foe.mood === "windup" && !isBoss) setMood(foe, "idle")
    return
  }
  foe.vx = speedOf(foe, foe.x < from.x ? -STUN_PUSH : STUN_PUSH)
  daze(foe, steps, "idle")
}
