import { type Foe, type Part, turnToHero } from "@/src/sim/foes/foe"
import { spitBall } from "@/src/sim/foes/inkBall"
import { sloshpot as pot } from "@/src/sim/foes/sloshpot"
import { type Champion, TRICK } from "./champion"

/** For so long it blows itself up, before it spits. */
export const TRICK_WINDUP = 62
const BALL = { damage: 16, bounces: 5 }
const STRIKE_STEPS = 20
const SINKS = 6
/** What it spits throws it back: so fast at first. */
const RECOIL = 7
/** At its trick it is so much larger, and can be hit there. */
const SWOLLEN = { wide: 1.25, over: 0.5 }
/** He draws so far back before he spits. */
const BACK = 32

const swollen = ({ x, y, width, height, facing }: Foe): Part => ({
  box: {
    left: x - (width * SWOLLEN.wide) / 2 - (facing > 0 ? BACK : 0),
    right: x + (width * SWOLLEN.wide) / 2 + (facing < 0 ? BACK : 0),
    top: y - height * (1 + SWOLLEN.over),
    bottom: y,
  },
  hurts: false,
})
const isSwollen = ({ mood, attack }: Foe) =>
  attack === TRICK && (mood === "windup" || mood === "strike")

/** It spits out a great ball of ink that bounces along. Hit it, and it goes back. */
export const sloshpot: Champion = {
  name: "Count Bottomless",
  greeting: "I never drink. I pour.",
  size: 1.3,
  crown: 38,
  health: 10.5,
  gold: 45,
  traits: {
    parts: (foe) => [
      ...(pot.parts?.(foe) ?? []),
      ...(isSwollen(foe) ? [swollen(foe)] : []),
    ],
  },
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
      if (foe.moodSteps === 1) {
        spitBall(foe, run, BALL)
        foe.vx = -foe.facing * RECOIL
      } else foe.vx *= 0.88
      foe.vy = 0
      return foe.moodSteps < STRIKE_STEPS ? "on" : "done"
    },
  },
}
