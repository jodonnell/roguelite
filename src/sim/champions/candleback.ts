import { launch } from "@/src/sim/shots"
import type { Champion } from "./champion"

const EMBERS = 5
const EMBER_EVERY = 9
const FLIGHT_STEPS = 56
const GRAVITY = 0.5
/** Where the first comes down, and how far apart they are. */
const FROM = 190
const APART = 165

/**
 * It blows out its own candles. The sparks come down before it in a row, from near
 * to far: go in under them, or cut one. In the dark it is tired for long.
 */
export const candleback: Champion = {
  name: "Many Returns",
  greeting: "It is my birthday. Again.",
  size: 1.45,
  crown: 30,
  health: 7.5,
  gold: 45,
  trick: {
    windupSteps: 50,
    restSteps: 110,
    strike(foe, run) {
      foe.vx = 0
      const i = (foe.moodSteps - 1) / EMBER_EVERY
      if (Number.isInteger(i) && i < EMBERS) {
        launch(run, {
          look: "ember",
          size: 32,
          damage: 11,
          gravity: GRAVITY,
          x: foe.x,
          y: foe.y - foe.height,
          vx: (foe.facing * (FROM + i * APART)) / FLIGHT_STEPS,
          vy: foe.height / FLIGHT_STEPS - (GRAVITY * FLIGHT_STEPS) / 2,
        })
      }
      return i < EMBERS ? "on" : "done"
    },
  },
}
