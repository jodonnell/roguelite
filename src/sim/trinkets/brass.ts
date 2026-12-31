import type { Trinket } from "./trinket"
import { tellOf } from "./trinket"

const SPEED = 21
const MOST_BOUNCES = 5

/**
 * It rings off whatever it hits. From a foe it comes back to where the magpie is
 * just then: whoever stays in its way catches it, and throws it again.
 */
export const brass: Trinket = {
  name: "Brass Brow",
  speed: SPEED,
  gravity: 0,
  size: 44,
  damage: 8,
  lasts: 130,
  meets(run, _, one, what) {
    if (what === "nothing" || one.bounces >= MOST_BOUNCES) return false
    one.bounces += 1
    one.broken = []
    const { x, y, height } = run.hero
    if (what === "wall") {
      // Back the way it came, wherever the wall is.
      one.x = one.wasX
      one.y = one.wasY
      one.vx = -one.vx
      one.vy = -one.vy
      one.struck = null
    } else {
      const across = x - one.x
      const down = y - height / 2 - (one.y - one.height / 2)
      const long = Math.hypot(across, down) || 1
      one.vx = (across / long) * SPEED
      one.vy = (down / long) * SPEED
    }
    tellOf(run, "brass", 0.15, one)
    return true
  },
}
