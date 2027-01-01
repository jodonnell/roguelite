import { WHITE } from "../look"
import { SHOT_COLORS } from "../shotColors"
import type { Tools } from "../show"
import { type Antics, type At, SOOT, CREAM, footOf } from "./antic"

const TIN = ["#f0a040", "#fff2b0", "#a8c4f0"]
/** Over the Bridegone's hat, and at his feet. */
const overHim = ({ x, y }: At) => ({ x, y: y - 168 })
const fallsFlat = (at: At, { crack, burst, dust, shakeBy }: Tools) => {
  crack(at, { way: 0, reach: 120, colors: [WHITE, ...TIN], count: 8 })
  burst(at, { count: 12, colors: TIN, vy: -8, speed: 10, size: 24, life: 34 })
  dust(footOf(at), { count: 8, speed: 8, size: 28, vy: -2 })
  shakeBy(12)
}

export const bridegone: Antics = {
  wakes(at, { burst, say }) {
    burst(at, { count: 8, colors: TIN, vy: -9, speed: 7, size: 18 })
    say("No! I can explain!", overHim(at), { color: CREAM, size: 1.05 })
  },
  bolts(at, { dust }) {
    dust(footOf(at), { count: 4, speed: 5, size: 20, vy: -1 })
  },
  snaps({ x, y }, { ring, burst }) {
    ring({ x, y: y + 14 }, 54, ["#fffbe0", "#ffb02e"], 10)
    burst({ x, y: y + 60 }, { count: 5, colors: TIN, vy: -7, speed: 6 })
  },
  dives(at, { dust, burst }) {
    dust(at, { count: 8, speed: 7, size: 26, vy: -4 })
    burst(at, { count: 7, colors: SOOT, vy: -8, speed: 7, size: 24 })
  },
  pops(at, { burst, ring, shakeBy }) {
    burst(at, { count: 18, colors: SOOT, vy: -12, speed: 11, size: 32 })
    ring(at, 120, ["#ff7a3a", "#ffe0a0"], 12)
    shakeBy(8)
  },
  hugs(at, { say }) {
    say("Mine!", overHim(at), { color: CREAM, size: 0.85 })
  },
  cracks(at, { say, burst, shakeBy }) {
    burst(at, { count: 14, colors: TIN, vy: -9, speed: 11, size: 24 })
    say("Did her aunts send you?", overHim(at), { color: CREAM })
    shakeBy(8)
  },
  cornered(at, { say, burst, shakeBy }) {
    burst(at, { count: 14, colors: TIN, vy: -9, speed: 11, size: 24 })
    say("There is no more roof!", overHim(at), { color: CREAM })
    shakeBy(10)
  },
  tripped(at, tools) {
    fallsFlat(at, tools)
    tools.say("clang!", overHim(at), { color: "#ffcf6a", size: 1.1 })
  },
  slips(at, { say, burst }) {
    burst(at, { count: 7, colors: TIN, vy: -4, speed: 6, size: 18 })
    say("Oh no. Oh no.", overHim(at), { color: CREAM, size: 0.8 })
  },
  hops(at, { dust }) {
    dust(at, { count: 6, speed: 6, size: 24, vy: -2 })
  },
  reels(at, { ring, burst, say }) {
    ring(at, 90, ["#d9ff7a", WHITE], 10)
    burst(at, { count: 7, colors: SHOT_COLORS.boot, speed: 8, size: 18 })
    say("Oof. Left foot.", overHim(at), { color: CREAM, size: 0.8 })
  },
  dropped(at, tools) {
    fallsFlat(at, tools)
    tools.say("My good trousers!", overHim(at), { color: CREAM, size: 0.9 })
  },
  booted(at, { ring, burst, glow, say, shakeBy }) {
    ring(at, 110, ["#d9ff7a", WHITE], 12)
    glow(at, 150, "#d9ff7a", 12)
    burst(at, { count: 8, colors: SHOT_COLORS.slipper, speed: 9, size: 20 })
    say("My good slipper!", overHim(at), { color: CREAM, size: 0.85 })
    shakeBy(9)
  },
  smoked(at, tools) {
    fallsFlat(at, tools)
    tools.burst(at, { count: 16, colors: SOOT, vy: -9, speed: 9, size: 34 })
    tools.say("Occupied!", overHim(at), { color: CREAM, size: 0.95 })
  },
  tied(at, tools) {
    fallsFlat(at, tools)
    tools.glow(at, 220, "#ffb02e", 16)
    tools.say("So this is the knot.", overHim(at), { color: CREAM })
  },
}
