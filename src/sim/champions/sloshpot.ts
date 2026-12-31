import { turnToHero } from "@/src/sim/foes/foe"
import { launch } from "@/src/sim/shots"
import type { Champion } from "./champion"

const BALL_SPEED = 6.6
const BALL_UP = 8
const STRIKE_STEPS = 20

/** It spits out a great ball of ink that bounces along. Hit it, and it goes back. */
export const sloshpot: Champion = {
  name: "Count Bottomless",
  size: 1.5,
  crown: 38,
  health: 3.4,
  gold: 45,
  trick: {
    windupSteps: 56,
    restSteps: 96,
    prepare(foe, run) {
      foe.vx = 0
      turnToHero(foe, run)
    },
    strike(foe, run) {
      foe.vx = 0
      if (foe.moodSteps === 1) {
        launch(run, {
          look: "ball",
          size: 64,
          damage: 16,
          gravity: 0.5,
          x: foe.x + (foe.facing * foe.width) / 2,
          y: foe.y - foe.height * 0.35,
          vx: foe.facing * BALL_SPEED,
          vy: -BALL_UP,
          bounces: 5,
        })
      }
      return foe.moodSteps < STRIKE_STEPS ? "on" : "done"
    },
  },
}
