import { type Antics, SAYS } from "./antic"

/** Over the numbers of a blow, which are over his head. */
const LIFTED = 112
const LAMPLIGHT = ["#ffd98a", "#fff6d0", "#ffb44a"]

export const nobody: Antics = {
  wakes(at, { dust }) {
    dust(at, { count: 8, speed: 5, size: 22, vy: -1 })
  },
  caught(_, { shakeBy }) {
    shakeBy(6)
  },
  "in his face"(at, { burst, glow, shakeBy }) {
    const face = { x: at.x, y: at.y + 60 }
    glow(face, 300, LAMPLIGHT[0], 16)

    burst(face, { count: 16, colors: LAMPLIGHT, speed: 12, size: 22 })

    shakeBy(14)
  },
  takes(at, { burst }) {
    burst(at, { count: 5, colors: LAMPLIGHT, speed: 5, size: 14 })
  },
  "page 1"(at, { say }) {
    say("Give me that!", { x: at.x, y: at.y - LIFTED }, SAYS)
  },
  swallows(at, { burst, glow, say, shakeBy }) {
    glow(at, 380, LAMPLIGHT[0], 26)

    burst(at, { count: 14, colors: LAMPLIGHT, speed: 9, size: 20, life: 40 })
    say("gulp", { x: at.x, y: at.y - 260 }, { ...SAYS, size: 1.1 })
    shakeBy(10)
  },
  slaps(at, { dust, shakeBy }) {
    dust(at, { count: 12, speed: 11, size: 30, vy: -1 })
    shakeBy(11)
  },
  claps(at, { dust, shakeBy }) {
    dust(at, { count: 14, speed: 12, size: 32, vy: -2 })
    shakeBy(14)
  },
}
