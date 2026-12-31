import { Container } from "pixi.js"
import { disc } from "../foes/pieces"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import type { QuirkLook } from "./look"

/** Its brim is at 0, 0, and its tip falls over behind. */
const cap: Glass = [
  {
    points: [
      -32, 2, -30, -16, -20, -36, -34, -44, -50, -32, -58, -14, -66, -20, -58,
      -44, -38, -60, -8, -54, 18, -34, 30, -14, 32, 2,
    ],
    colors: ["#5a7ae0", "#8fb0ff", "#4a66c8"],
    light: 1.05,
    outer: 5,
    cut: (x, y) => Math.floor((x * 0.8 - y) / 20) + 10,
  },
  {
    points: [-37, 6, -34, -7, 0, -11, 34, -7, 37, 6, 0, 9],
    colors: ["#fff8ea", "#e4e2ee"],
    light: 1.2,
    outer: 4,
    cut: (x) => Math.floor((x + 37) / 19),
  },
  disc(-62, -12, 11, 11, "#ffe27a", { light: 1.4, outer: 4 }),
]
const zed: Glass = [
  {
    points: [
      -13, -14, 13, -14, 13, -7, -2, 7, 13, 7, 13, 14, -13, 14, -13, 7, 2, -7,
      -13, -7,
    ],
    colors: ["#cfe0ff"],
    isSharp: true,
    light: 1.4,
    outer: 4,
  },
]

const ZEDS = 3
const ZED_STEPS = 132

export const goodNapper: QuirkLook = ({ shout, burst }) => {
  const hat = createPart(cap).view
  const zeds = Array.from({ length: ZEDS }, () => createPart(zed).view)
  const before = new Container({ children: [hat, ...zeds] })
  /** From 0 to 1, as the cap comes and goes. */
  let on = 0
  let asleep = 0

  return {
    before,
    step({ odd, hero, events, freeze }) {
      for (const { type } of events) {
        if (type !== "wake") continue
        shout("wha…?", { x: hero.x, y: hero.y - 190 })
        burst(
          { x: hero.x, y: hero.y - 150 },
          {
            count: 8,
            colors: ["#8fb0ff", "#fff8ea"],
            vy: -5,
            speed: 5,
            size: 21,
          },
        )
      }
      if (freeze > 0) return
      const isAsleep = odd.nap?.isAsleep ?? false
      asleep = isAsleep ? asleep + 1 : 0
      on = isAsleep ? Math.min(1, on + 0.12) : Math.max(0, on - 0.25)
    },
    draw({ hero }, alpha, { crown }, time) {
      hat.visible = on > 0
      hat.position.set(crown.x, crown.y + 13 - (1 - on) * 46)
      hat.rotation = crown.turn + Math.sin(time * 0.05) * 0.05
      hat.scale.set(0.8 * hero.facing, 0.8)
      hat.alpha = on
      zeds.forEach((one, i) => {
        const passed = asleep + alpha - (i * ZED_STEPS) / ZEDS
        one.visible = asleep > 0 && passed > 0
        const part = (passed % ZED_STEPS) / ZED_STEPS
        one.position.set(
          crown.x + hero.facing * (34 + part * 46) + Math.sin(part * 9 + i) * 9,
          crown.y - 4 - part * 120,
        )
        one.scale.set(0.45 + part * 0.75)
        one.rotation = Math.sin(part * 7 + i) * 0.25
        one.alpha = Math.min(1, part * 6, (1 - part) * 3)
      })
    },
  }
}
