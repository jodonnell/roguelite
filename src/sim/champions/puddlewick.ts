import { launch } from "@/src/sim/shots"
import type { Champion } from "./champion"

/** Where its three drops go, from where the hero is: beyond, short, and there. */
const DROPS = [210, -210, 0]
const DROP_EVERY = 13
const FLIGHT_STEPS = 92
const GRAVITY = 0.213

/**
 * It spits up three great drops of wax, and where they come down the floor burns.
 * Cut them in the air, or keep to the gaps.
 */
export const puddlewick: Champion = {
  name: "Nanny Drip",
  greeting: "Look how you've grown. Hold still.",
  size: 1.18,
  crown: 16,
  health: 7,
  chances: 2,
  gold: 50,
  trick: {
    windupSteps: 54,
    restSteps: 110,
    strike(foe, run) {
      foe.vx = 0
      const i = (foe.moodSteps - 1) / DROP_EVERY
      if (Number.isInteger(i) && i < DROPS.length) {
        const y = foe.y - foe.height
        const to = run.hero.x + DROPS[i] * foe.facing
        launch(run, {
          look: "drop",
          size: 40,
          damage: 12,
          gravity: GRAVITY,
          x: foe.x,
          y,
          vx: (to - foe.x) / FLIGHT_STEPS,
          vy: foe.height / FLIGHT_STEPS - (GRAVITY * FLIGHT_STEPS) / 2,
        })
      }
      return i < DROPS.length ? "on" : "done"
    },
  },
}
