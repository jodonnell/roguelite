import type { Shows } from "./show"

const CREAM = ["#fff6dc", "#ffe0a0", "#c9b8ff"]
const SHADE = ["#b9a8ff", "#7a66e0", "#fff6dc"]

/** What an idea does that is only tried out. The rest is in `draw/wild/`. */
export const wild: Pick<Shows, "wild"> = {
  wild({ what, x, y }, { burst, ring, beams, shakeBy, say }) {
    const at = { x, y }
    switch (what) {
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
