import { STAGE_HEIGHT, STAGE_WIDTH } from "../stage"
import type { Shows } from "./show"

const GOLD = ["#ffd45a", "#fff3b0", "#f0a030"]
const PLUM = ["#8a4aa8", "#c08ae8", "#ffd45a"]

/** The hunter comes and goes, and one day it is beaten. */
export const hunter: Pick<Shows, "hunter"> = {
  hunter({ what, x, y }, tools) {
    const { burst, ring, beams, glow, shakeBy, dust, window, celebrate } = tools
    const at = { x, y }
    switch (what) {
      case "comes":
        dust(at, { count: 12, speed: 7, size: 24 })
        burst(at, { count: 12, colors: PLUM, speed: 8, size: 15 })
        ring(at, 190, PLUM, 26)
        shakeBy(5)
        return
      case "shies":
        burst(at, { count: 6, colors: PLUM, speed: 6, size: 12 })
        return
      case "leaves":
        burst(at, { count: 9, colors: PLUM, speed: 5, size: 13 })
        return
      case "feeds":
        // What it has taken closes up in it.
        ring(at, 150, GOLD, 22)
        glow(at, 170, "#ffd45a", 34)
        burst(at, { count: 9, colors: GOLD, speed: 4, size: 12 })
        return
      case "flees":
        burst(at, {
          count: 22,
          colors: [...GOLD, ...PLUM],
          speed: 11,
          size: 17,
        })
        ring(at, 230, GOLD, 28)
        shakeBy(6)
        return
      case "beaten": {
        const colors = [...GOLD, ...PLUM]
        burst(at, { count: 60, colors, speed: 17, size: 24 })
        ring(at, 420, GOLD, 44)
        beams(at, 520, GOLD, 60)
        glow(at, 460, "#ffd45a", 60)
        shakeBy(15)
        const middle = window() ?? { x, y }
        const isNear =
          Math.abs(middle.x - x) < STAGE_WIDTH &&
          Math.abs(middle.y - y) < STAGE_HEIGHT
        celebrate({ at: isNear ? at : middle, colors, steps: 90 })
      }
    }
  },
}
