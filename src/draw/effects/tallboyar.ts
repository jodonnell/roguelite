import { GOLD, WHITE } from "./look"
import type { Shows } from "./show"

const BRASS = ["#ffc83e", "#ffe08a", "#c8742e"]
const WOOD = ["#b8683c", "#d48a50", "#7c58a4"]
const CLOTH = ["#2fb8a0", "#7ce0c8", "#8a68d0"]
const WOOL = ["#f4aa44", "#ea8cb0", "#fff0d0"]
const LINEN = ["#f4ead8", "#8ad0e8", "#f0c8d8", "#8a68d0", "#ffe0a0"]

/** What happens to the Tallboyar. All else of him is seen in his own drawers. */
export const tallboyar: Pick<Shows, "tall"> = {
  tall(event, { burst, ring, glow, crack, say, shakeBy, dust }) {
    const { x, y, what } = event
    if (what === "breaks") {
      // The lock flies, and all that was locked up with it.
      crack(event, {
        way: -1.57,
        reach: 240,
        colors: [WHITE, ...GOLD],
        count: 13,
      })
      ring(event, 360, [...GOLD, WHITE], 28)
      glow(event, 420, GOLD[0], 26)
      burst(event, {
        count: 20,
        colors: BRASS,
        vy: -9,
        speed: 16,
        size: 40,
        life: 50,
        inFront: 6,
      })
      burst(event, {
        count: 30,
        colors: LINEN,
        vy: -16,
        speed: 15,
        size: 34,
        spread: 220,
        life: 76,
      })
      say("clack!", { x, y: y - 110 }, { color: "#ffe08a" })
      shakeBy(20)
    } else if (what === "covers") {
      ring(event, 190, GOLD, 18)
      glow(event, 220, GOLD[0], 14)
      burst(event, { count: 14, colors: BRASS, vy: -6, speed: 12, size: 28 })
      shakeBy(11)
    } else if (what === "knots") {
      // Both his hands have hold of each other, and won't let go.
      ring(event, 260, [WHITE, ...GOLD], 20)
      glow(event, 260, GOLD[0], 18)
      burst(event, { count: 18, colors: WOOL, vy: -5, speed: 12, size: 26 })
      say("clap!", { x, y: y - 110 }, { color: "#ffe08a", size: 1.2 })
      shakeBy(15)
    } else if (what === "slaps") {
      // Right in his own face.
      crack(event, {
        way: -1.57,
        reach: 210,
        colors: [WHITE, ...GOLD],
        count: 11,
      })
      ring(event, 300, [WHITE, ...GOLD], 22)
      glow(event, 320, GOLD[0], 20)
      burst(event, { count: 20, colors: WOOL, vy: -8, speed: 14, size: 28 })
      say("slap!", { x, y: y - 120 }, { color: "#ffe08a", size: 1.3 })
      shakeBy(20)
    } else if (what === "worn") {
      say("phew!", { x, y: y - 90 }, { color: "#ffe08a" })
      dust(event, { count: 8, speed: 6, size: 26 })
    } else if (what === "reels") {
      ring(event, 320, [WHITE, ...GOLD], 22)
      say("whoa!", { x, y: y - 100 }, { color: "#ffe08a", size: 1.2 })
      burst(event, { count: 22, colors: LINEN, vy: -9, speed: 12, size: 28 })
      shakeBy(20)
    } else if (what === "gasps") {
      say("oof!", { x, y: y - 90 }, { color: "#ffe08a" })
      dust(event, { count: 10, speed: 8, size: 30 })
      burst(event, { count: 12, colors: WOOD, vy: -5, speed: 10, size: 26 })
      shakeBy(14)
    } else if (what === "pulls") {
      // His sleeve goes up with somebody at the end of it, and loses some threads.
      const up = { way: -1.57, reach: 420, colors: CLOTH, count: 5 }
      crack({ x, y: y - 40 }, up)
      burst(event, { count: 16, colors: CLOTH, vy: -19, speed: 7, size: 26 })
      say("hup!", { x, y: y - 190 }, { color: "#ffe08a", size: 1.1 })
      shakeBy(8)
    } else {
      ring(event, 150, [WHITE, ...GOLD], 16)
      dust(event, { count: 14, speed: 9, size: 30 })
    }
  },
}
