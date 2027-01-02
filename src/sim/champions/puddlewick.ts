import { launch } from "@/src/sim/shots"
import type { Champion } from "./champion"

const DROPS = 4
/** Long enough apart to see where each one goes. */
const DROP_EVERY = 24
const FLIGHT_STEPS = 76
const GRAVITY = 0.28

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
  trick: {
    windupSteps: 54,
    restSteps: 110,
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
