import { foesNear, heroMiddle, hit, mightOf } from "@/src/sim/finds/harm"
import type { Run } from "@/src/sim/state"
import { WHOLE } from "@/src/sim/gear"
import type { Power } from "./power"
import { tellPower } from "./tell"

/** For how long one has to stand still, and what still counts as that. */
export const DOOR_SHUTS = 45
const STILL_SPEED = 1
/** For how long there is no other door after one was struck. */
export const DOOR_REST = 240
/** How far a door gets that is thrown open, and what it takes. */
const DOOR_REACH = 280
const DOOR_PART = 3

const isStill = ({ hero }: Run) =>
  hero.move === "free" && hero.isGrounded && Math.abs(hero.vx) < STILL_SPEED

export const nightPorter: Power = {
  step(run) {
    const { powers } = run.gear
    powers.doorRest = Math.max(0, powers.doorRest - 1)
    if (powers.hasDoor || powers.doorRest > 0) return
    powers.stillSteps = isStill(run) ? powers.stillSteps + 1 : 0
    if (powers.stillSteps < DOOR_SHUTS) return
    powers.hasDoor = true
    tellPower(run, "nightPorter", "shut")
  },
  takes(run, count) {
    const { powers } = run.gear
    if (!powers.hasDoor) return false
    powers.hasDoor = false
    powers.stillSteps = 0
    powers.doorRest = DOOR_REST
    if (count < WHOLE) {
      tellPower(run, "nightPorter", "struck")
      return true
    }
    const middle = heroMiddle(run)
    tellPower(run, "nightPorter", "flung", middle, DOOR_REACH)
    for (const foe of foesNear(run, middle, DOOR_REACH)) {
      hit(run, foe, mightOf(run) * DOOR_PART, run.hero.x)
    }
    return true
  },
}
