import { type Foe, turnToHero, wayToHero } from "@/src/sim/foes/foe"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import type { Champion } from "./champion"

const UP = 27
const ACROSS = 12
const FLIGHT_STEPS = 45
const GUST_SPEED = 10
const GUST_STEPS = 52

const blowGusts = (foe: Foe, run: Run) => {
  run.events.push({ type: "thud", x: foe.x, y: foe.y })
  for (const way of [1, -1]) {
    launch(run, {
      look: "gust",
      size: 52,
      damage: 13,
      gravity: 0,
      x: foe.x + (way * foe.width) / 2,
      y: foe.y,
      vx: way * GUST_SPEED,
      vy: 0,
      lasts: GUST_STEPS,
    })
  }
}

/** It leaps high and slams itself shut: a gust goes both ways along the floor. */
export const omnibus: Champion = {
  name: "The Complete Works",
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
        blowGusts(foe, run)
        return "done"
      }
      foe.vx = foe.aimX
      return "on"
    },
  },
}
