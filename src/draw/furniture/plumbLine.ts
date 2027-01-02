import { Container, Graphics } from "pixi.js"
import {
  flip,
  heftOf,
  himIn,
  isOver,
  panY,
  scalesIn,
  sideOf,
} from "@/src/sim/foes/hundredwightHeft"
import { plumbIn } from "@/src/sim/foes/hundredwightPlumb"
import { SCREEN_WIDTH } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { mix } from "../between"
import { INK } from "../look"

/*
 * What Plumb hangs on: the line that the Hundredwight holds, a rail that goes farther
 * than the old one, and silver air below for as long as it is about to come down.
 */

/** Where the line of the moon runs along under the roof. */
export const RAIL = 78
const SILVER = "#b8acf0"
const BANDS = 14
/** Where his fist is, from his feet, with his arm up. */
const FIST = { x: 110, y: 254 }

export const createPlumbLine = () => {
  const rail = new Graphics()
    .rect(230, RAIL - 6, SCREEN_WIDTH - 460, 12)
    .fill(INK)
    .rect(234, RAIL - 3, SCREEN_WIDTH - 468, 6)
    .fill("#b87a2a")
  const air = new Graphics()
  const line = new Graphics()
  const view = new Container({ children: [rail, line, air], visible: false })
  return {
    view,
    /** Whether it hangs where the hook would be in its way. */
    isUsed: (run: Run) => !!himIn(run) && !!plumbIn(run),
    draw(run: Run, alpha: number) {
      const him = himIn(run)
      const plumb = plumbIn(run)
      const scales = scalesIn(run)
      view.visible = !!plumb && !!scales
      air.clear()
      line.clear()
      if (!plumb || !scales) return
      const x = mix(plumb.wasX, plumb.x, alpha)
      if (!him) return
      const isHis = him.attack === "plumb"
      // It rolls along on a small wheel, and he has the other end.
      line.circle(x, RAIL, 13).fill(INK).circle(x, RAIL, 8).fill("#e8a838")
      if (isHis && him.mood !== "rest") {
        const hand = him.x + him.facing * FIST.x
        for (const [color, width] of [
          [INK, 9],
          ["#ffe9b8", 4],
        ] as const) {
          line
            .moveTo(x, RAIL)
            .lineTo(hand, RAIL)
            .lineTo(hand, him.y - FIST.y)
            .stroke({ color, width, join: "round" })
        }
      }
      const isStill = isHis && him.mood === "strike"
      const isAimed = isHis && him.mood === "windup"
      if (!(isAimed || isStill || !plumb.isDown) || him.safeSteps > 0) return
      const side = sideOf(x)
      const isOnHim = !heftOf(him).isUp && Math.abs(x - him.x) < him.width / 2
      const isInPan = isOver(x, side) && side === flip(heftOf(him).side)
      const floor = isOnHim
        ? him.y - him.height
        : isInPan
          ? panY(scales, side)
          : scales.homeY
      const top = plumb.y
      const high = (floor - top) / BANDS
      if (high <= 0) return
      const beat = 0.8 + Math.sin(run.step * 0.5) * 0.2
      const strong = isAimed ? Math.min(1, him.moodSteps / 8) : 1.6
      const half = plumb.width / 2
      for (let i = 0; i < BANDS; i += 1) {
        const part = ((i + 1) / BANDS) ** 1.5
        const fade = (0.06 + 0.24 * part) * strong * beat
        air
          .rect(x - half, top + i * high, half * 2, high + 0.5)
          .fill({ color: SILVER, alpha: fade })
      }
      air
        .rect(x - half - 6, floor - 5, half * 2 + 12, 8)
        .fill({ color: SILVER, alpha: strong * beat })
    },
  }
}
