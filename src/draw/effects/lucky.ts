import type { Shows } from "./show"

const GOLD = ["#ffd45a", "#fff3b0", "#f0a030"]
const PALE = ["#fff8e4", "#bff0ff"]

/** What the lucky one is up to. Its hats and its words are in `draw/lucky/`. */
export const lucky: Pick<Shows, "lucky"> = {
  lucky({ what, x, y, pick }, tools) {
    const { burst, ring, beams, glow, shakeBy, dust, say, after } = tools
    const at = { x, y }
    const middle = { x, y: y - 50 }
    switch (what) {
      case "gasps":
      case "again":
        ring(middle, 130, PALE, 18)
        burst(middle, { count: 8, colors: PALE, speed: 8, size: 13 })
        return
      case "runs":
        dust(at, { count: 7, speed: 5, size: 20 })
        return
      case "stumbles":
        dust(at, { count: 9, speed: 5, size: 22 })
        shakeBy(2)
        return
      case "cornered":
        dust(at, { count: 6, speed: 3, size: 20 })
        return
      case "beaten":
        burst(at, { count: 46, colors: GOLD, speed: 16, size: 23, vy: -5 })
        ring(at, 300, GOLD, 36)
        beams(at, 380, GOLD, 46)
        glow(at, 360, "#ffd45a", 50)
        shakeBy(9)
        after(10, () =>
          say(`+${pick}`, { x, y: y - 120 }, { color: "#ffd45a" }),
        )
        return
      default:
    }
  },
}
