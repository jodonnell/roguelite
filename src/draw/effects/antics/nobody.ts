import { WHITE } from "../look"
import { type Antics, SAYS } from "./antic"

/** Over the numbers of a blow, which are over his head. */
const LIFTED = 112
const LAMPLIGHT = ["#ffd98a", "#fff6d0", "#ffb44a"]
const DUSK = ["#7f8cf0", "#c9d0ff"]

export const nobody: Antics = {
  wakes(at, { ring }) {
    ring({ x: at.x, y: at.y + 60 }, 150, DUSK, 18)
  },
  caught(at, { ring, say, shakeBy }) {
    ring({ x: at.x, y: at.y + 60 }, 170, LAMPLIGHT, 16)
    say("Look away!", { x: at.x, y: at.y - LIFTED }, SAYS)
    shakeBy(6)
  },
  "in his face"(at, { ring, burst, glow, say, shakeBy }) {
    const face = { x: at.x, y: at.y + 60 }
    glow(face, 300, LAMPLIGHT[0], 16)
    ring(face, 220, [WHITE, ...LAMPLIGHT], 18)
    burst(face, { count: 16, colors: LAMPLIGHT, speed: 12, size: 22 })
    say("Who did that?", { x: at.x, y: at.y - LIFTED }, SAYS)
    shakeBy(14)
  },
  takes(at, { ring, burst }) {
    ring(at, 90, LAMPLIGHT, 12)
    burst(at, { count: 5, colors: LAMPLIGHT, speed: 5, size: 14 })
  },
  "page 1"(at, { say }) {
    say("Give me that!", { x: at.x, y: at.y - LIFTED }, SAYS)
  },
  swallows(at, { ring, burst, glow, say, shakeBy }) {
    glow(at, 380, LAMPLIGHT[0], 26)
    ring(at, 240, LAMPLIGHT, 20)
    burst(at, { count: 14, colors: LAMPLIGHT, speed: 9, size: 20, life: 40 })
    say("gulp", { x: at.x, y: at.y - 260 }, { ...SAYS, size: 1.1 })
    shakeBy(10)
  },
  slaps(at, { dust, shakeBy }) {
    dust(at, { count: 12, speed: 11, size: 30, vy: -1 })
    shakeBy(11)
  },
  claps(at, { ring, dust, shakeBy }) {
    ring(at, 150, LAMPLIGHT, 14)
    dust(at, { count: 14, speed: 12, size: 32, vy: -2 })
    shakeBy(14)
  },
}
