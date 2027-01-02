import { turnToHero } from "@/src/sim/foes/foe"
import { spitBall } from "@/src/sim/foes/inkBall"
import type { Champion } from "./champion"

/** For so long it blows itself up, before it spits. */
export const TRICK_WINDUP = 56
const BALL = { damage: 16, bounces: 5 }
const STRIKE_STEPS = 20
const SINKS = 6

/** It spits out a great ball of ink that bounces along. Hit it, and it goes back. */
export const sloshpot: Champion = {
  name: "Count Bottomless",
  greeting: "I never drink. I pour.",
  size: 1.3,
  crown: 38,
  health: 10.5,
  gold: 45,
  trick: {
    windupSteps: TRICK_WINDUP,
    restSteps: 96,
    prepare(foe, run) {
      foe.vx = 0
      // It comes down, as its ball is to roll along the floor.
      const down = run.hero.y - foe.y
      foe.vy = Math.max(-SINKS, Math.min(SINKS, down))
      turnToHero(foe, run)
    },
    strike(foe, run) {
      foe.vx = 0
      foe.vy = 0
      if (foe.moodSteps === 1) spitBall(foe, run, BALL)
      return foe.moodSteps < STRIKE_STEPS ? "on" : "done"
    },
  },
}
