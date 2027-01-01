import { LIGHTS } from "../fun"
import type { Shows } from "./show"

/** What an idea does that is only tried out. Most of it is in `draw/fun.ts`. */
export const fun: Pick<Shows, "fun"> = {
  fun({ what, x, y, force }, { ring, glow, burst, shakeBy, glint }, run) {
    const at = { x, y }
    const color = LIGHTS[run.ringer.hero]
    const colors = [color, "#fff6dc"]
    switch (what) {
      case "cracks":
        glint(at, 0.8 + force, color)
        return
      case "lit":
        ring(at, 90 + force * 160, colors, 16)
        return
      case "breaks":
        glow(at, 130 + force * 260, color, 18)
        shakeBy(1.5 + force * 9)
        return
      case "shouts":
        shakeBy(3 + force * 4)
        return
      case "oops":
        burst(at, {
          count: 14,
          colors: ["#ffd45a", "#fff6dc"],
          speed: 13,
          size: 17,
        })
        ring(at, 130, ["#ffd45a", "#fff6dc"], 16)
        shakeBy(6)
        return
      default:
    }
  },
}
