import { GOLD, WHITE } from "../look"
import { type Antics, type At, CREAM } from "./antic"

const NIGHTLY = ["#cfdcff", "#ffd878", "#fff8e2"]
const WOOLLY = ["#fffdf2", "#eee6ff", "#cfdcff"]
const over = ({ x, y }: At, by: number) => ({ x, y: y - by })

export const insomniarch: Antics = {
  wakes(at, { ring, say }) {
    ring(over(at, -40), 150, NIGHTLY, 18)
    say("WHO is WALKING?", over(at, 20), { color: CREAM, size: 1.05 })
  },
  listens(at, { ring, say }) {
    ring(at, 90, NIGHTLY, 14)
    say("hm?", over(at, 90), { color: CREAM, size: 0.8 })
  },
  wonders(at, { ring, say }) {
    ring(at, 120, ["#ff7a3a", "#ffe0a0"], 12)
    // All of it is to be read, also at a wall.
    const x = Math.min(Math.max(at.x, 200), 1720)
    say("WHAT?!", { x, y: at.y - 90 }, { color: "#ffb27a", size: 0.95 })
  },
  shrugs: (at, { say }) =>
    say("Nobody.", over(at, 10), { color: CREAM, size: 0.85 }),
  deafened(at, { ring, burst, glow, crack, say, shakeBy }) {
    const ear = over(at, -40)
    ring(ear, 190, NIGHTLY, 20)
    glow(ear, 200, "#ffd878", 16)
    crack(ear, { way: 0, reach: 130, colors: GOLD, count: 8 })
    burst(ear, { count: 12, colors: NIGHTLY, vy: -5, speed: 10, size: 22 })
    say("My EAR!", over(at, 20), { color: "#ffe08a", size: 1.05 })
    shakeBy(11)
  },
  dozes(at, { burst, glow, say }) {
    glow(at, 190, "#cfdcff", 26)
    const wool = { colors: WOOLLY, gravity: -0.03, life: 60 }
    burst(at, { count: 10, vy: -3, speed: 4, size: 22, ...wool })
    say("z z z", over(at, 10), { color: "#cfe0ff", size: 1 })
  },
  loses: (at, { say }) =>
    say("Now I have to start again!", over(at, 10), {
      color: "#ffb27a",
      size: 0.85,
    }),
  counts: (at, { say }) =>
    say("One... two...", over(at, 10), { color: CREAM, size: 0.8 }),
  cracks(at, { ring, burst, crack, shakeBy }) {
    ring(at, 170, NIGHTLY, 18)
    crack(at, { way: 0, reach: 120, colors: [WHITE, ...GOLD], count: 8 })
    burst(at, { count: 16, colors: NIGHTLY, vy: -9, speed: 11, size: 26 })
    shakeBy(12)
  },
  snuffs(at, { dust, ring, shakeBy }) {
    dust(at, { count: 9, speed: 9, size: 28, vy: -2 })
    ring(at, 100, ["#ffe08a", "#fff6c0"], 10)
    shakeBy(9)
  },
  leaps: (at, { dust }) => dust(at, { count: 4, speed: 4, size: 18, vy: -1 }),
  rings(at, { ring, shakeBy }) {
    ring(at, 150, ["#ffd878", WHITE], 14)
    shakeBy(5)
  },
}
