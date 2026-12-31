import { turnToHero, wayToHero } from "@/src/sim/foes/foe"
import { blowGusts } from "@/src/sim/foes/gusts"
import type { Champion } from "./champion"

const UP = 27
const ACROSS = 12
const FLIGHT_STEPS = 45
const GUST = { damage: 13, lasts: 52 }

/** It leaps high and slams itself shut: a gust goes both ways along the floor. */
export const omnibus: Champion = {
  name: "The Complete Works",
  greeting: "In eleven volumes. Sit down.",
  size: 1.4,
  crown: 30,
  health: 2.4,
  chances: 3,
  gold: 50,
  trick: {
    windupSteps: 52,
    restSteps: 96,
    prepare(foe, run) {
      foe.vx = 0
      turnToHero(foe, run)
    },
    strike(foe, run) {
      if (foe.moodSteps === 1) {
        const { x } = wayToHero(foe, run)
        foe.aimX = Math.max(-ACROSS, Math.min(ACROSS, x / FLIGHT_STEPS))
        foe.vy = -UP
      }
      if (foe.moodSteps > 1 && foe.isGrounded) {
        foe.vx = 0
        blowGusts(foe, run, GUST)
        return "done"
      }
      foe.vx = foe.aimX
      return "on"
    },
  },
}
