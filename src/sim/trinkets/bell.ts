import { type Foe, setMood } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { tellOf, type Trinket } from "./trinket"

export const RING_REACH = 330
const RING_STUN = 75
const STEADY_WEIGHT = 5

/** Stops what a foe is about to do. What is heavy is only thrown out of it. */
export const startle = (foe: Foe, steps: number) => {
  if (kindOf(foe.kind).weight < STEADY_WEIGHT) {
    foe.stunSteps = Math.max(foe.stunSteps, steps)
    setMood(foe, "idle")
  } else if (foe.mood === "windup") setMood(foe, "rest")
}

const ring = (run: Run, x: number, y: number) => {
  for (const foe of run.rooms[run.at].foes) {
    const away = Math.hypot(foe.x - x, foe.y - foe.height / 2 - y)
    if (away - foe.width / 2 > RING_REACH) continue
    foe.isWarded = false
    startle(foe, RING_STUN)
  }
}

/** It rings where it stops, and all that hear it are dazed, and lose their wards. */
export const bell: Trinket = {
  name: "Clapper",
  speed: 19,
  gravity: 0,
  size: 40,
  damage: 12,
  lasts: 26,
  meets(run, _, one) {
    const at = { x: one.x, y: one.y - one.height / 2 }
    ring(run, at.x, at.y)
    tellOf(run, "bell", 0.35, at)
    return false
  },
}
