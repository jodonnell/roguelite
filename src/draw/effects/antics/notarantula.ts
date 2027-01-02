import { GOLD, WHITE } from "../look"
import type { Tools } from "../show"
import { type Antics, type At, CREAM } from "./antic"

const PAPER = ["#fff1d6", "#ffe2b4", "#dfe9ff"]
const WAXY = ["#d062b4", "#ffc4ec", "#8a2a88"]
const WATER = ["#8fe8f0", "#e8ffff", "#58c0c8"]
/** The Notarantula, as she reads, and as it is about her for once. */
const READS = { color: CREAM, size: 0.85 }
const GLAD = { color: "#ffe08a", size: 0.95 }
const overHer = ({ x, y }: At) => ({ x, y: y - 96 })
const isGiven = (at: At, { ring, glow, burst, shakeBy }: Tools) => {
  ring({ x: at.x, y: at.y + 120 }, 200, ["#ffd25a", WHITE], 16)
  glow(at, 260, "#ffd25a", 18)
  burst(at, { count: 14, colors: GOLD, vy: -9, speed: 9, size: 20 })
  shakeBy(12)
}

export const notarantula: Antics = {
  "looks up"(at, { say, burst }) {
    burst(at, { count: 6, colors: PAPER, vy: -7, speed: 6, size: 22 })
    say("A client! At last!", overHer(at), { color: CREAM, size: 1.05 })
  },
  // What she reads, and nobody else is named in it.
  "reads bath": (at, { say }) => say("one bath for you!", overHer(at), READS),
  "reads carpet": (at, { say }) =>
    say("the good carpet for you!", overHer(at), READS),
  "reads cat": (at, { say }) => say("the cat for you!", overHer(at), READS),
  "reads all": (at, { say }) =>
    say("everything for you!", overHer(at), { ...READS, size: 1.05 }),
  turns(at, { ring, glow, burst, shakeBy }) {
    ring(at, 120, ["#ffd25a", WHITE], 12)
    glow(at, 170, "#ffd25a", 12)
    burst(at, { count: 9, colors: PAPER, vy: -5, speed: 8, size: 22 })
    shakeBy(6)
  },
  returned(at, { ring, crack, dust, shakeBy }) {
    ring(at, 110, ["#d9ff7a", WHITE], 12)
    crack(at, { way: 0, reach: 110, colors: ["#d9ff7a", WHITE], count: 7 })
    dust({ x: at.x, y: at.y + 56 }, { count: 7, speed: 8, size: 26, vy: -2 })
    shakeBy(8)
  },
  bumped(at, { say, burst, shakeBy }) {
    burst(at, { count: 10, colors: WAXY, vy: -8, speed: 8, size: 20 })
    say("Return to sender?!", overHer(at), { color: CREAM, size: 0.85 })
    shakeBy(10)
  },
  "gets bath"(at, tools) {
    isGiven(at, tools)
    tools.say("A bath! It nearly fits!", overHer(at), GLAD)
  },
  "gets carpet"(at, tools) {
    isGiven(at, tools)
    tools.say("So warm! For ME?", overHer(at), GLAD)
  },
  "gets cat"(at, tools) {
    isGiven(at, tools)
    tools.say("it sat on ME!", overHer(at), GLAD)
  },
  lands(at, { dust, burst, ring, shakeBy }) {
    dust(at, { count: 14, speed: 12, size: 34, vy: -2 })
    burst(at, { count: 14, colors: WATER, vy: -12, speed: 9, size: 22 })
    ring(at, 170, WATER, 14)
    shakeBy(14)
  },
  pounces(at, { dust }) {
    dust(at, { count: 6, speed: 7, size: 22, vy: -1 })
  },
  stamps(at, { dust, burst, ring, shakeBy }) {
    dust(at, { count: 12, speed: 12, size: 32, vy: -2 })
    burst(at, { count: 9, colors: WAXY, vy: -9, speed: 9, size: 20 })
    ring(at, 150, WAXY, 12)
    shakeBy(14)
  },
  reels(at, { say, burst, ring, shakeBy }) {
    burst(at, { count: 10, colors: PAPER, vy: -7, speed: 8, size: 22 })
    ring({ x: at.x, y: at.y + 60 }, 150, [CREAM, WHITE], 12)
    say("Who put out the light?!", overHer(at), { color: CREAM, size: 0.95 })
    shakeBy(9)
  },
  "ends it"(at, { say, burst, shakeBy }) {
    burst(at, { count: 18, colors: WAXY, vy: -9, speed: 12, size: 26 })
    say("And now the last page!", overHer(at), { color: CREAM, size: 1.05 })
    shakeBy(11)
  },
  sighs(at, { say }) {
    say("back to you!", overHer(at), { color: CREAM, size: 0.8 })
  },
  cracks(at, { say, burst, shakeBy }) {
    burst(at, { count: 16, colors: WAXY, vy: -9, speed: 11, size: 24 })
    say("There is a codicil!", overHer(at), { color: CREAM, size: 1.05 })
    shakeBy(9)
  },
}
