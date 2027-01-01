import { Container, Graphics } from "pixi.js"
import { EDGE, RING } from "../danger/hot"
import { createHalo } from "../glass/halo"
import { createPart } from "../glass/part"
import { mix } from "../between"
import { warning as sign } from "./signs"

/*
 * The one warning of all foes, whatever they wind up for: a red ring closes in on it, which
 * the eye follows from the other side of the room, and then a red sign stands over its
 * head until it strikes. Nothing flashes.
 */

/** In so many steps the ring has closed. */
const CLOSES = 16
/** It begins so much wider than the foe is, and ends right around it. */
const WIDEST = 2.5
/** Nor is it smaller than this at first, or a small foe would have a small warning. */
const LEAST = 62
/** The sign springs out so large, and is as it stays after so many steps. */
const SPRINGS = 1.75
const SETTLES = 12

/** A little too far, and back, without ever jumping. */
const settled = (age: number) => {
  const left = 1 - Math.min(1, age / SETTLES)
  return 1 + (SPRINGS - 1) * left ** 2
}

/** How far the ring is from the middle of the foe then, or null if it has closed. */
export const ringAt = (age: number, reach: number): number | null => {
  const part = age / CLOSES
  if (part < 0 || part >= 1) return null
  const around = Math.max(LEAST, reach)
  return around * mix(WIDEST, 1, 1 - (1 - part) ** 2)
}

/** Only common foes need the ring: nobody overlooks a lord. */
export const createAlarm = (reach: number, hasRing: boolean) => {
  const ring = new Graphics()
  const plate = new Container({
    children: [createHalo(sign, 9), createPart(sign).view],
  })
  const view = new Container({ children: [ring, plate], visible: false })
  return {
    view,
    hide() {
      view.visible = false
    },
    /** `age` is how long it has wound up, and the sign stands on its point at `top`. */
    draw(
      age: number,
      middle: Readonly<{ x: number; y: number }>,
      top: Readonly<{ x: number; y: number }>,
      time: number,
    ) {
      view.visible = true
      plate.position.set(top.x, top.y)
      plate.scale.set(settled(age) * (1 + Math.sin(time * 0.26) * 0.06))
      const wide = hasRing ? ringAt(age, reach) : null
      ring.visible = wide !== null
      if (wide === null) return
      ring.clear()
      const alpha = Math.min(1, 0.45 + age / CLOSES)
      for (const [color, width] of [
        [RING, 17],
        [EDGE, 10],
      ] as const)
        ring.circle(middle.x, middle.y, wide).stroke({ color, width, alpha })
    },
  }
}
