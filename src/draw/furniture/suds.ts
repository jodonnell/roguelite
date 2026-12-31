import { Container, Graphics } from "pixi.js"
import { plugOf, SINK_HALF, suds as rules, TAP } from "@/src/sim/furniture/suds"
import { CELL } from "@/src/sim/grid"
import { fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import type { FurnitureLook } from "./figure"

const FOAM = ["#eaf4ff", "#d4e8fa", "#f2ecff", "#c8dcf4", "#fbe9f4"]
const WATER = ["#3f8fa8", "#357f9c", "#4a9cb0", "#3a889f"]
const BRASS = ["#f0b84a", "#d99c38", "#ffcf6a"]
const WATER_HIGH = 3 * CELL

/** What can be stood on is level, and its heads of foam hang down from there. */
const foam = cutGlass((cut) => {
  const count = 21
  for (const [row, light] of [
    [1, 0.62],
    [0, 0.78],
  ]) {
    for (let i = 0; i <= count - row; i += 1) {
      const x = -SINK_HALF + ((i + row / 2) / count) * 2 * SINK_HALF
      const size = 34 + ((i * 7 + row * 3) % 5) * 5
      const y = 34 + row * 34
      cut(
        ellipse(
          Math.max(-SINK_HALF + size, Math.min(SINK_HALF - size, x)),
          y,
          size,
          size * 0.88,
          16,
        ),
        { colors: FOAM, light, lead: 5, cut: fan(x - 9, y - 9, 3) },
      )
    }
  }
  cut(box(-SINK_HALF, 0, 2 * SINK_HALF, 15), {
    colors: ["#ffffff", "#f0f8ff", "#fff0fa"],
    light: 1.02,
    cut: strips(0, 52),
  })
})
const water = cutGlass((cut) =>
  cut(box(-SINK_HALF, 0, 2 * SINK_HALF, WATER_HIGH), {
    colors: WATER,
    light: 0.5,
    cut: (x, y) =>
      Math.floor((y + Math.sin(x / 90) * 13 + 40) / 48) * 40 +
      Math.floor((x + Math.sin(y / 30) * 20 + 900) / 150),
  }),
)

/** Its spout ends at 0, 0. It comes from the wall at the right. */
const tap = cutGlass((cut) => {
  cut(limb([110, 10, 96, -50, 40, -74, 2, -48, 0, 0], [34, 28, 24, 22, 20]), {
    colors: BRASS,
    light: 0.86,
    cut: strips(0.5, 36),
    lead: 6,
  })
  cut(box(-26, -6, 52, 16), { colors: BRASS, light: 0.95 })
  cut(box(78, 4, 66, 26), { colors: BRASS, light: 0.74, cut: strips(0, 33) })
})
/** Its handle turns about 0, 0. */
const handle = cutGlass((cut) => {
  for (const turn of [0, 1, 2, 3]) {
    const [x, y] = [
      Math.cos((turn * Math.PI) / 2),
      Math.sin((turn * Math.PI) / 2),
    ]
    cut(limb([0, 0, x * 44, y * 44], [8, 13]), { colors: BRASS, light: 0.9 })
  }
  cut(ellipse(0, 0, 18, 18, 18), {
    colors: ["#e8f4ff", "#9cc8ea"],
    light: 1,
    cut: fan(0, 0, 4),
  })
})

const WAVES = [0, 1, 2, 3, 4]

/** Dishwater under a deep head of foam, and the tap that it comes from. */
export const suds: FurnitureLook = {
  glasses: [foam, water, tap, handle],
  create(piece, run) {
    const parts = {
      water: createPart(water).view,
      foam: createPart(foam).view,
      tap: createPart(tap).view,
      handle: createPart(handle).view,
    }
    const jet = new Graphics()
    const spout = { x: plugOf(piece) + TAP.x - 66, y: piece.homeY + TAP.y + 30 }
    parts.tap.position.set(spout.x, spout.y)
    parts.handle.position.set(spout.x + 50, spout.y - 92)
    const topNow = () => rules.ledges?.(piece, run)[0].y ?? piece.y
    let time = 0
    let pours = 0
    return {
      view: new Container({
        children: [parts.water, jet, parts.foam, parts.tap, parts.handle],
      }),
      trembling: [parts.tap, parts.handle],
      step() {
        time += 1
        const isOpen = piece.state === "rises"
        pours += ((isOpen ? 1 : 0) - pours) * (isOpen ? 0.2 : 0.06)
        if (isOpen) parts.handle.rotation += 0.09
      },
      draw(_, alpha) {
        const top = topNow() - (1 - alpha) * (piece.y - piece.wasY)
        parts.foam.position.set(plugOf(piece), top)
        parts.water.position.set(plugOf(piece), top + 40)
        parts.water.scale.y = (piece.homeY - top - 40) / WATER_HIGH
        jet.clear()
        const drop = top - spout.y
        if (pours < 0.02 || drop < 0) return
        for (const i of WAVES) {
          const aside = (i - 2) * 8 * pours
          jet
            .moveTo(spout.x + aside, spout.y)
            .bezierCurveTo(
              spout.x + aside + Math.sin(time / 6 + i) * 6,
              spout.y + drop * 0.4,
              spout.x + aside - Math.sin(time / 5 + i) * 8,
              spout.y + drop * 0.7,
              spout.x + aside * 1.5,
              top + 10,
            )
            .stroke({
              color: i % 2 ? "#bfe6f4" : "#7cc4dc",
              width: 9 * pours + 1,
              alpha: 0.9,
            })
        }
      },
    }
  },
}
