import { launch } from "@/src/sim/shots"
import type { Foe, Part } from "@/src/sim/foes/foe"
import { puddlewick as candle } from "@/src/sim/foes/puddlewick"
import { type Champion, HAIL, TRICK } from "./champion"

export const DROPS = 4
/** Long enough apart to see where each one goes. */
export const DROP_EVERY = 24
/** She swallows it in three gulps, which one can count. */
export const SWELLS_FOR = 62
export const SPENT_FOR = 110
const FLIGHT_STEPS = 76
const GRAVITY = 0.28

/** How far her arms reach at it, and how high she is thrown up, as she can be hit there. */
const ARMS = 120
/** She reaches further for a cheek to pinch. */
const PINCHES = 142
const THROWN = 44

const armsOf = ({ x, y, width, height, attack }: Foe): Part => {
  const reach = width / 2 + (attack === HAIL ? PINCHES : ARMS)
  return {
    box: {
      left: x - reach,
      right: x + reach,
      top: y - height - THROWN,
      bottom: y - height * 0.2,
    },
    hurts: false,
  }
}

const reachesOut = ({ attack, mood }: Foe) =>
  attack === HAIL || (attack === TRICK && mood !== "idle")

/**
 * It throws up great drops of its wax, one after the other, and each comes down where
 * the hero was. Keep walking, and best towards it: then it has none left for a while.
 */
export const puddlewick: Champion = {
  name: "Nanny Drip",
  greeting: "Look how you've grown. Hold still.",
  size: 1.18,
  crown: 26,
  health: 6,
  chances: 2,
  gold: 50,
  traits: {
    parts: (foe) => [
      ...(candle.parts?.(foe) ?? []),
      ...(reachesOut(foe) ? [armsOf(foe)] : []),
    ],
  },
  trick: {
    windupSteps: SWELLS_FOR,
    restSteps: SPENT_FOR,
    strike(foe, run) {
      foe.vx = 0
      const i = (foe.moodSteps - 1) / DROP_EVERY
      if (Number.isInteger(i) && i < DROPS) {
        const y = foe.y - foe.height
        const { hero } = run
        launch(run, {
          look: "drop",
          size: 48,
          damage: 12,
          gravity: GRAVITY,
          x: foe.x,
          y,
          vx: (hero.x - foe.x) / FLIGHT_STEPS,
          vy: (hero.y - y) / FLIGHT_STEPS - (GRAVITY * FLIGHT_STEPS) / 2,
        })
      }
      return i < DROPS - 1 ? "on" : "done"
    },
  },
}
