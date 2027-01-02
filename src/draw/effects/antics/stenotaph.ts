import { GOLD, WHITE } from "../look"
import { type Antics, SAYS } from "./antic"

const INKED = ["#7f96ff", "#dfe6ff"]
const STONY = ["#a9c6bd", "#e6fff0", "#7f96ff"]
const PAPER = ["#fff1d6", "#ffe2b4", "#dfe9ff"]
/** Over the numbers of a blow, which are over his head. */
const LIFTED = 112

export const stenotaph: Antics = {
  "looks up"(at, { ring, say, shakeBy }) {
    ring({ x: at.x, y: at.y + 120 }, 210, INKED, 18)
    say("Shh! It is listening!", { x: at.x, y: at.y - LIFTED }, SAYS)
    shakeBy(4)
  },
  writes(at, { say }) {
    say("Go on!", { x: at.x, y: at.y - LIFTED }, { ...SAYS, size: 0.7 })
  },
  reads(at, { ring, say }) {
    ring({ x: at.x, y: at.y + 90 }, 110, INKED, 12)
    say("And I quote!", { x: at.x, y: at.y - LIFTED }, SAYS)
  },
  // He has learnt to be somewhere else. In the end he only writes of himself.
  "goes off"(at, { say }) {
    say("Not here!", { x: at.x, y: at.y - LIFTED }, SAYS)
  },
  "page 1"(at, { say }) {
    say("Next page!", { x: at.x, y: at.y - LIFTED }, SAYS)
  },
  "page 2"(at, { say }) {
    say("Last chapter! Me!", { x: at.x, y: at.y - LIFTED }, SAYS)
  },
  jumps(at, { dust, shakeBy }) {
    dust(at, { count: 9, speed: 8, size: 30, vy: -2 })
    shakeBy(5)
  },
  stamps(at, { dust, burst, shakeBy }) {
    dust(at, { count: 16, speed: 13, size: 36, vy: -1 })
    burst(at, { count: 8, colors: STONY, vy: -8, speed: 8, size: 22 })
    shakeBy(15)
  },
  crosses(at, { burst, shakeBy }) {
    burst(at, { count: 12, colors: INKED, speed: 11, size: 20, life: 26 })
    shakeBy(8)
  },
  rules(_, { shakeBy }) {
    shakeBy(7)
  },
  caught(at, { ring, burst, say, shakeBy }) {
    ring({ x: at.x, y: at.y + 120 }, 170, INKED, 16)
    burst(at, { count: 10, colors: STONY, speed: 9, size: 20, life: 30 })
    say("I wrote that?", { x: at.x, y: at.y - LIFTED }, SAYS)
    shakeBy(10)
  },
  // Nobody can write as fast as that.
  swamped(at, { ring, burst, say, shakeBy }) {
    ring({ x: at.x, y: at.y + 120 }, 170, INKED, 16)
    const sheet = { colors: PAPER, vy: -9, speed: 9, size: 34, life: 60 }
    burst({ x: at.x, y: at.y - 20 }, { count: 9, ...sheet })
    say("Not so fast!", { x: at.x, y: at.y - LIFTED }, SAYS)
    shakeBy(10)
  },
  "own word"(at, { ring, burst, glow, say, shakeBy }) {
    glow({ x: at.x, y: at.y + 120 }, 320, "#ffe27a", 18)
    ring({ x: at.x, y: at.y + 120 }, 260, [WHITE, ...GOLD], 20)
    burst(at, { count: 22, colors: STONY, speed: 14, size: 28, life: 44 })
    say("That was me!", { x: at.x, y: at.y - LIFTED }, { ...SAYS, size: 1.1 })
    shakeBy(20)
  },
  stands(at, { dust, say }) {
    dust(at, { count: 8, speed: 8, size: 26, vy: -1 })
    say("noted", { x: at.x, y: at.y - 350 }, { ...SAYS, size: 0.7 })
  },
}
