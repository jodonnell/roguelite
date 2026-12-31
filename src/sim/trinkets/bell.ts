import type { Run } from "@/src/sim/state"
import { startle } from "./startle"
import { tellOf, type Trinket } from "./trinket"

export const RING_REACH = 330
const RING_STUN = 75

const ring = (run: Run, x: number, y: number) => {
  for (const foe of run.rooms[run.at].foes) {
    const away = Math.hypot(foe.x - x, foe.y - foe.height / 2 - y)
    if (away - foe.width / 2 > RING_REACH) continue
    foe.isWarded = false
    startle(run, foe, RING_STUN)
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
