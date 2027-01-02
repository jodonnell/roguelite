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
  yawns: (at, { say }) =>
    say("Haaah...", over(at, 10), { color: CREAM, size: 0.85 }),
  one: (at, { ring, say }) => {
    ring(over(at, -60), 110, NIGHTLY, 14)
    say("One...", over(at, 130), { color: "#cfe0ff", size: 1.3 })
  },
  two: (at, { ring, say }) => {
    ring(over(at, -60), 130, NIGHTLY, 16)
    say("Two...", over(at, 130), { color: "#cfe0ff", size: 1.4 })
  },
  deafened(at, { ring, burst, glow, crack, say, shakeBy }) {
    const ear = over(at, -40)
    ring(ear, 190, NIGHTLY, 20)
    glow(ear, 200, "#ffd878", 16)
    crack(ear, { way: 0, reach: 130, colors: GOLD, count: 8 })
    burst(ear, { count: 12, colors: NIGHTLY, vy: -5, speed: 10, size: 22 })
    say("My EAR!", over(at, 20), { color: "#ffe08a", size: 1.05 })
    shakeBy(11)
  },
  dazed(at, { ring, burst, crack, shakeBy }) {
    const head = over(at, -40)
    ring(head, 170, NIGHTLY, 18)
    crack(head, { way: 0, reach: 110, colors: GOLD, count: 8 })
    burst(head, { count: 8, colors: NIGHTLY, vy: -5, speed: 9, size: 20 })
    shakeBy(9)
  },
  falls(at, { dust, ring, burst, shakeBy }) {
    dust(at, { count: 14, speed: 12, size: 32, vy: -2 })
    ring(at, 200, NIGHTLY, 16)
    burst(at, { count: 8, colors: WOOLLY, vy: -6, speed: 9, size: 20 })
    shakeBy(14)
  },
  dozes(at, { burst, glow, say }) {
    glow(at, 190, "#cfdcff", 26)
    const wool = { colors: WOOLLY, gravity: -0.03, life: 60 }
    burst(at, { count: 10, vy: -3, speed: 4, size: 22, ...wool })
    say("Three... z z z", over(at, 130), { color: "#cfe0ff", size: 1 })
  },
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
  rings(at, { ring, shakeBy }) {
    ring(at, 150, ["#ffd878", WHITE], 14)
    shakeBy(5)
  },
}
