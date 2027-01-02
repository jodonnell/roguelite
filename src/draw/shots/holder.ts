import { Container } from "pixi.js"
import type { Shot, ShotLook } from "@/src/sim/shots"

/*
 * What a shot lies in: it is drawn out the way that it flies, most of all as it is let go
 * of, and pressed flat where it bounces.
 */

/** These keep to the floor, hang, or are of a stuff that doesn't give. */
const FIRM: readonly ShotLook[] = [
  "bell",
  "groan",
  "gust",
  "hoop",
  "knell",
  "pin",
  "plumb",
  "puddle",
  "pudding",
  "sheep",
  "splash",
  "surf",
  "wave",
]

const LONGER = 0.008
const MOST = 0.14
const AT_FIRST = { much: 0.3, steps: 9 }
const PRESSED = { much: 0.34, steps: 8 }

export const createHolder = (picture: Container, look: ShotLook) => {
  const inner = new Container({ children: [picture] })
  const outer = new Container({ children: [inner] })
  const isFirm = FIRM.includes(look)
  let fell = false
  let pressed = -PRESSED.steps
  return {
    view: outer,
    /** So much larger it is than it was painted. */
    grow: (much: number) => inner.scale.set(much),
    draw({ vx, vy, age, waits = 0, isDown = false }: Shot, alpha: number) {
      if (isFirm) return
      // It has met the floor, and flies up again.
      if (fell && vy < 0) pressed = age
      fell = vy > 0
      const way = Math.atan2(vy, vx)
      const since = age + alpha - waits
      const isFlying = since > 0 && !isDown
      const first = isFlying ? Math.max(0, 1 - since / AT_FIRST.steps) : 0
      const flat = Math.max(0, 1 - (age + alpha - pressed) / PRESSED.steps)
      const fast = isFlying ? Math.min(MOST, Math.hypot(vx, vy) * LONGER) : 0
      const long = fast + first * AT_FIRST.much - flat * PRESSED.much
      outer.rotation = way
      outer.scale.set(1 + long, 1 - long * 0.8)
      inner.rotation = -way
    },
  }
}
