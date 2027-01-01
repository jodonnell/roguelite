import type { Shows } from "./show"

const CREAM = ["#fff6dc", "#ffe0a0", "#c9b8ff"]
const SHADE = ["#b9a8ff", "#7a66e0", "#fff6dc"]

/** What an idea does that is only tried out. The rest is in `draw/wild/`. */
export const wild: Pick<Shows, "wild"> = {
  wild({ what, x, y }, { burst, ring, beams, glow, shakeBy, dust, say }) {
    const at = { x, y }
    switch (what) {
      case "kneels":
        dust({ x, y: y + 40 }, { count: 8, speed: 4, size: 20 })
        ring(at, 150, CREAM, 24)
        return
      case "ties":
        burst(at, { count: 22, colors: CREAM, speed: 10, size: 18 })
        ring(at, 190, CREAM, 26)
        glow(at, 220, "#fff0c0", 30)
        return
      case "flings":
      case "bats":
        burst(at, { count: 9, colors: CREAM, speed: 9, size: 16 })
        shakeBy(3)
        return
      case "bowls":
      case "hitsOthers":
        burst(at, { count: 12, colors: CREAM, speed: 13, size: 20 })
        ring(at, 130, CREAM, 14)
        shakeBy(5)
        return
      case "begins":
        ring({ x, y: y - 60 }, 120, SHADE, 20)
        return
      case "learned":
        ring({ x, y: y - 60 }, 240, SHADE, 30)
        beams({ x, y: y - 60 }, 220, SHADE, 30)
        return
      case "round":
        ring(at, 90, SHADE, 12)
        return
      case "strikes":
        return
      case "together":
        burst(at, { count: 20, colors: CREAM, speed: 15, size: 22 })
        ring(at, 170, CREAM, 18)
        beams(at, 200, CREAM, 18)
        say("Together!", { x, y: y - 100 }, { color: "#fff0b0" })
        shakeBy(6)
    }
  },
}
