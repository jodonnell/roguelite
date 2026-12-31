import { foesNear, heroMiddle, hit, mightOf } from "@/src/sim/finds/harm"
import type { Foe } from "@/src/sim/foes/foe"
import { WHOLE } from "@/src/sim/gear"
import { healthOfChampion } from "@/src/sim/champions/crown"
import { kindOf } from "@/src/sim/stepFoes"
import type { Power } from "./power"
import { tellPower } from "./tell"

const FIRST = 1.5
/** For how long no blow may be struck, and how hard the next one is. */
export const HELD_STEPS = 180
const MIGHTY = 3
const RING_REACH = 260
const RING_PART = 1.5

const isWhole = ({ health, kind, reign }: Foe) =>
  health >= (reign ? healthOfChampion(kind) : kindOf(kind).health)

export const sundayBell: Power = {
  step(run, count) {
    const { powers } = run.gear
    const { move } = run.hero
    // A blow that hits nobody doesn't spend it, but it doesn't grow either.
    if (count < WHOLE || move === "swing" || move === "plunge") return
    if (powers.heldSteps >= HELD_STEPS) return
    powers.heldSteps += 1
    if (powers.heldSteps === HELD_STEPS) tellPower(run, "sundayBell", "ready")
  },
  blow({ gear }, foe, count) {
    const isMighty = count >= WHOLE && gear.powers.heldSteps >= HELD_STEPS
    return (isWhole(foe) ? FIRST : 1) * (isMighty ? MIGHTY : 1)
  },
  hear(run, count) {
    const { powers } = run.gear
    // What flies on by itself is no blow, and doesn't spend it.
    if (count < WHOLE || !powers.hasStruck) return
    const wasReady = powers.heldSteps >= HELD_STEPS
    powers.heldSteps = 0
    if (!wasReady) return
    const met = run.events.flatMap((event) =>
      event.type === "foeHit" ? [event.foe] : [],
    )
    const middle = heroMiddle(run)
    tellPower(run, "sundayBell", "rings", middle, RING_REACH)
    for (const foe of foesNear(run, middle, RING_REACH)) {
      if (met.includes(foe.id)) continue
      hit(run, foe, mightOf(run) * RING_PART, run.hero.x)
    }
  },
}
