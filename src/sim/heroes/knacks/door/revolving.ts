import { gainOf } from "@/src/sim/finds/themes"
import { isHeavy } from "@/src/sim/heroes/knacks/yarn/heavy"
import type { Run } from "@/src/sim/state"
import type { Door } from "./door"

/*
 * The revolving door: for as long as he holds the key it goes round and round, and
 * whoever is near is drawn into it. In the end it is out of breath.
 */

/** One turn, and how many there are at most. */
export const SPIN_STEPS = 20
const MOST_SPINS = 5
/** So far off they feel the draught, to each side and up or down. */
export const PULL_REACH = 330
const PULL_HIGH = 170
const PULL_SPEED = 8
/** Nobody is drawn farther in than this. */
const PULLED = 26
/** What each turn does, as a part of what the door does. */
const SPIN_DAMAGE = 0.8

export const spinDamage = (run: Run) =>
  SPIN_DAMAGE * (1 + gainOf(run, "helpers"))

const isHeld = ({ hero }: Run) => hero.held.attack && hero.move !== "hurt"

export const spinsOn = (run: Run, { slam }: Door): boolean =>
  !!slam && slam.spins < MOST_SPINS && isHeld(run)

export const pullIn = (run: Run, door: Door) => {
  if (!isHeld(run)) return
  for (const foe of run.rooms[run.at].foes) {
    const aside = door.x - foe.x
    const isNear =
      Math.abs(aside) < PULL_REACH && Math.abs(foe.y - door.y) < PULL_HIGH
    if (!isNear || isHeavy(foe) || foe.safeSteps > 0) continue
    foe.stunSteps = Math.max(foe.stunSteps, 2)
    foe.vx = Math.abs(aside) < PULLED ? 0 : Math.sign(aside) * PULL_SPEED
  }
}
