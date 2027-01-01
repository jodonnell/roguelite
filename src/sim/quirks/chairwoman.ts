import type { Quirk } from "./quirk"

/** With this part of its health it gets up again. */
const HELPED_UP_WITH = 0.35
const SAFE_STEPS = 90
const THROWN_UP = 9

export const chairwoman: Quirk = {
  name: "Chairwoman Comes Along",
  blurb:
    "Come back to life once. The late chairwoman takes 20% of all gold, needed or not.",
  change(stats) {
    stats.goldShare *= 0.8
  },
  react(run) {
    const { odd, hero, stats, events } = run
    if (run.ending !== "fallen" || run.endingSteps > 0 || odd.hasHelped) return
    odd.hasHelped = true
    run.ending = null
    hero.health = Math.max(1, Math.round(stats.health * HELPED_UP_WITH))
    hero.safeSteps = SAFE_STEPS
    hero.vy = -THROWN_UP
    events.push({ type: "helpedUp", x: hero.x, y: hero.y })
  },
}
