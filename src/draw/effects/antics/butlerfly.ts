import { GOLD, WHITE } from "../look"
import { SHOT_COLORS } from "../shotColors"
import { type Antics, type At, FIRE, CREAM, footOf } from "./antic"

const CHINA = SHOT_COLORS.plate
const SILK = ["#f0ea9a", "#fff6c4", "#8a68d8"]
/** Over the Butlerfly, and what is on his hand. */
const overHead = ({ x, y }: At) => ({ x, y: y - 190 })
const atTray = ({ x, y }: At) => ({ x, y: y - 120 })

export const butlerfly: Antics = {
  wakes(at, { ring, say }) {
    ring(atTray(at), 70, CHINA, 14)
    say("Dinner! Send nothing back!", overHead(at), {
      color: CREAM,
      size: 1.05,
    })
  },
  serves(at, { ring }) {
    ring({ x: at.x, y: at.y - 70 }, 40, CHINA, 8)
  },
  lays(at, { ring, dust }) {
    ring(at, 44, ["#9ab8ff", WHITE], 10)
    dust(at, { count: 3, speed: 4, size: 14, vy: -1 })
  },
  catches(at, { ring, glow, say, shakeBy }) {
    ring(atTray(at), 76, CHINA, 12)
    glow(atTray(at), 110, "#bcd0ff", 10)
    say("Got it!", overHead(at), { color: CREAM, size: 0.8 })
    shakeBy(4)
  },
  heaves(at, { ring, glow, say, shakeBy }) {
    ring(atTray(at), 110, CHINA, 14)
    glow(atTray(at), 150, "#bcd0ff", 12)
    say("Oof! Got it!", overHead(at), { color: CREAM, size: 0.95 })
    shakeBy(8)
  },
  totters(at, { ring, glow, say }) {
    ring(atTray(at), 130, GOLD, 16)
    glow(atTray(at), 170, "#ffe27a", 16)
    say("Oh no! Oh no!", overHead(at), { color: "#ffe27a", size: 1.1 })
  },
  crashes(at, { burst, crack, ring, shakeBy }) {
    const top = atTray(at)
    crack(top, { way: 0, reach: 150, colors: CHINA, count: 10 })
    ring(top, 170, CHINA, 16)
    burst(top, { count: 26, colors: CHINA, vy: -9, speed: 12, size: 26 })
    shakeBy(18)
  },
  rises(at, { dust, say }) {
    dust(footOf(at), { count: 6, speed: 6, size: 22, vy: -2 })
    say("Saved one!", overHead(at), { color: CREAM, size: 0.85 })
  },
  /** His coat splits, and out come his tails. */
  opens(at, { burst, ring, glow, say }) {
    burst(at, { count: 18, colors: SILK, vy: -5, speed: 9, size: 24 })
    ring(at, 170, SILK, 18)
    glow(at, 190, SILK[0], 16)
    say("Pardon my tails!", overHead(at), { color: CREAM, size: 1 })
  },
  lights(at, { burst, glow, say, shakeBy }) {
    burst(at, { count: 16, colors: FIRE, vy: -9, speed: 7, gravity: -0.05 })
    glow(at, 200, FIRE[0], 20)
    say("Time for dessert!", overHead(at), { color: CREAM, size: 1 })
    shakeBy(8)
  },
  grips(at, { ring }) {
    ring({ x: at.x, y: at.y - 60 }, 70, ["#ff8a5a", CREAM], 16)
  },
  pulls(at, { dust, say }) {
    dust(footOf(at), { count: 7, speed: 9, size: 24, vy: -2 })
    say("Ta-da!", overHead(at), { color: CREAM, size: 0.9 })
  },
}
