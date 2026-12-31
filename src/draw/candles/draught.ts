import { Container, type PointData } from "pixi.js"
import { isLit } from "@/src/sim/candles/candles"
import { windAt } from "@/src/sim/candles/draught"
import type { Run } from "@/src/sim/state"
import { NO_LEAD } from "../foes/pieces"
import type { Glass } from "../glass/paintPart"
import { createPart, preloadGlass } from "../glass/part"
import { STAGE_HEIGHT, STAGE_WIDTH } from "../stage"

/** A long pane of air, with a curl at its end. It flies to the right. */
const gust: Glass = [
  {
    points: [
      -120, 0, -40, -5, 40, -5, 74, -10, 86, -24, 76, -36, 62, -32, 64, -24, 72,
      -26, 74, -19, 62, -12, 40, 2, -40, 3,
    ],
    colors: ["#d8f4ff", "#a9e0ff"],
    light: 1.4,
    outer: NO_LEAD,
    cut: (x) => Math.floor((x + 120) / 52),
  },
]
const COUNT = 16
const FAST = 26
const MARGIN = 200

/** The same number from 0 to 1 for the same gust. */
const varied = (i: number, by: number) => (i * by) % 1

/** Wind, as it goes through the part of the room that is seen. */
export const createWind = (corner: () => PointData) => {
  preloadGlass([gust])
  const gusts = Array.from({ length: COUNT }, () => createPart(gust).view)
  const view = new Container({ children: gusts })
  /** How far it has blown. */
  let blown = 0
  let seen = 0
  return {
    view,
    step(run: Run) {
      const { way, force, isComing } = windAt(run.step)
      const wanted = !isLit(run, "draught") ? 0 : isComing ? 0.4 : force
      seen += (wanted - seen) * 0.12
      blown += way * (isComing ? 0.22 : force) * FAST
      view.visible = seen > 0.01
      if (!view.visible) return
      const at = corner()
      const wide = STAGE_WIDTH + 2 * MARGIN
      gusts.forEach((one, i) => {
        const pace = 0.7 + varied(i, 0.618) * 0.6
        const along = varied(i, 0.37) * wide + blown * pace
        const x = ((along % wide) + wide) % wide
        const y = (varied(i, 0.618) * 0.86 + 0.06) * STAGE_HEIGHT
        one.position.set(
          at.x + x - MARGIN,
          at.y + y + Math.sin(along / 160 + i) * 16,
        )
        one.scale.set(way * (0.6 + varied(i, 0.23) * 0.7), 0.8)
        // The nearer to the hero, the less there is to look at.
        one.alpha = seen * (0.25 + varied(i, 0.71) * 0.35)
      })
    },
  }
}
