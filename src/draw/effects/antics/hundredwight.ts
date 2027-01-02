import { GOLD, WHITE } from "../look"
import type { Antics } from "./antic"

const MOON = ["#ffe27a", "#fff7d2"]
const FLOOR = ["#94609c", "#7a4a8a", "#d8a8d0"]
const IRON = ["#7f96e8", "#e8ecff", "#ffc94a"]

export const hundredwight: Antics = {
  thrown(at, { dust, burst, shakeBy }) {
    dust(at, { count: 10, speed: 9, size: 30, vy: -3 })
    burst(at, { count: 6, colors: GOLD, vy: -9, speed: 6, size: 18 })
    shakeBy(9)
  },
  stuck(at, { burst, crack, dust, say, shakeBy }) {
    crack(at, { way: 0, reach: 150, colors: FLOOR, count: 9 })
    burst(at, { count: 14, colors: FLOOR, vy: -11, speed: 10, size: 26 })
    dust(at, { count: 14, speed: 9, size: 34, vy: -3 })
    say("oh no", { x: at.x, y: at.y - 220 }, { color: MOON[0] })
    shakeBy(20)
  },
  hugs(at, { ring, glow, say }) {
    const heart = { x: at.x, y: at.y - 90 }
    glow(heart, 210, MOON[0], 20)
    ring(heart, 130, MOON, 18)
    say("there, there", { x: at.x, y: at.y - 250 }, { color: MOON[0] })
  },
  jumps(at, { dust, shakeBy }) {
    dust(at, { count: 9, speed: 8, size: 30, vy: -2 })
    shakeBy(6)
  },
  flings(at, { ring, burst }) {
    ring(at, 90, [WHITE, ...GOLD], 12)
    burst(at, { count: 7, colors: GOLD, vy: -10, speed: 5, size: 18 })
  },
  met(at, { ring, burst, glow, crack, say, shakeBy }) {
    ring(at, 190, MOON, 18)
    glow(at, 260, MOON[0], 16)
    crack(at, { way: 0, reach: 130, colors: MOON, count: 9 })
    burst(at, { count: 16, colors: MOON, speed: 13, size: 24, life: 40 })
    say("oof!", { x: at.x, y: at.y - 286 }, { color: MOON[0], size: 1.1 })
    shakeBy(16)
  },
  lands(at, { dust, shakeBy }) {
    dust(at, { count: 14, speed: 12, size: 34, vy: -1 })
    shakeBy(15)
  },
  over(at, { burst, dust, shakeBy }) {
    dust(at, { count: 16, speed: 13, size: 36, vy: -2 })
    burst(at, { count: 12, colors: IRON, vy: -8, speed: 9, size: 24 })
    shakeBy(20)
  },
  bowls(at, { dust, shakeBy }) {
    dust(at, { count: 8, speed: 8, size: 26, vy: -1 })
    shakeBy(5)
  },
  trips(at, { ring, crack, burst, say, shakeBy }) {
    ring(at, 150, MOON, 16)
    crack(at, { way: 0, reach: 110, colors: GOLD, count: 8 })
    burst(at, { count: 12, colors: GOLD, vy: -8, speed: 10, size: 22 })
    say("oof!", { x: at.x, y: at.y - 286 }, { color: MOON[0], size: 1.1 })
    shakeBy(13)
  },
  bonked(at, { ring, burst, say, shakeBy }) {
    ring(at, 130, MOON, 16)
    burst(at, { count: 10, colors: IRON, vy: -7, speed: 9, size: 22 })
    say("Plumb!", { x: at.x, y: at.y - 140 }, { color: MOON[0], size: 1 })
    shakeBy(15)
  },
  thuds(at, { dust, shakeBy }) {
    dust(at, { count: 14, speed: 12, size: 34, vy: -1 })
    shakeBy(14)
  },
  catches(at, { crack, glow }) {
    glow(at, 80, MOON[0], 10)
    crack(at, { way: 0, reach: 50, colors: GOLD, count: 5 })
  },
  slips(at, { burst, say }) {
    burst(at, { count: 5, colors: GOLD, speed: 6, size: 16 })
    say("oh", { x: at.x, y: at.y - 220 }, { color: "#e8ecff", size: 0.8 })
  },
}
