import type { Run } from "@/src/sim/state"
import type { Find } from "./find"
import { foesNear, heroMiddle, mightOf, nip, putThing } from "./harm"

const REACH = 205
/** With less than this part of its health, it burns. */
const LOW = 0.35
const BURN_STEPS = 22
const BURN = 0.4

const isLow = ({ hero, stats }: Run) => hero.health < stats.health * LOW

export const lastCandleEnd: Find = {
  name: "The Last Candle-End",
  line: "It only ever shines when it is nearly over.",
  does: "While you have little health left, a ring of cold fire burns the foes around you.",
  step(run) {
    const isBurning = run.finds.things.some(
      ({ find }) => find === "lastCandleEnd",
    )
    if (isBurning || !isLow(run)) return
    putThing(run, {
      find: "lastCandleEnd",
      ...heroMiddle(run),
      reach: REACH,
      lasts: Infinity,
    })
  },
  move(run, fire) {
    const { x, y } = heroMiddle(run)
    fire.x = x
    fire.y = y
    if (!isLow(run)) fire.lasts = 0
    else if (fire.age % BURN_STEPS === 0) {
      for (const foe of foesNear(run, fire, REACH)) {
        nip(run, foe, mightOf(run) * BURN, x)
      }
    }
  },
}
