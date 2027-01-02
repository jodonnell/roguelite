import { Graphics } from "pixi.js"
import { isBat } from "@/src/sim/foes/vespergilt"
import type { Foe } from "@/src/sim/foes/foe"
import { isHere } from "@/src/sim/hunter/hunter"
import type { Run } from "@/src/sim/state"
import { BURSTS_AT, FLIES_AT } from "../foes/vespergiltActs"
import { INK } from "../look"

/** One falls out of its wings every so many steps, and is gone after so many. */
const EVERY = 2
const LASTS = 84
/** From one end of its wings to the other. */
const WIDE = 260
/** As it bursts out of its purse, as many as this fly to all sides. */
const SHOWER = 26
const COLORS = ["#ffd45a", "#fff0a8", "#d89a30"]

type Flake = {
  x: number
  y: number
  vx: number
  vy: number
  age: number
  turn: number
}

const showers = ({ x, y, height }: Foe, seed: number): Flake[] =>
  Array.from({ length: SHOWER }, (_, i) => {
    const way = (i / SHOWER) * Math.PI * 2
    const fast = 5 + ((i * 7) % 5) * 1.3
    const [aside, up] = [Math.cos(way), Math.sin(way)]
    const from = { x: x + aside * 40, y: y - height / 2 + up * 40 }
    return {
      ...from,
      vx: aside * fast,
      vy: up * fast - 2,
      age: 0,
      turn: seed + i,
    }
  })

/** As a bat it loses leaf gold on its way, which no other thing that flies does. */
export const createTrailView = () => {
  const view = new Graphics()
  let flakes: Flake[] = []
  let at = -1
  return {
    view,
    step(run: Run) {
      if (at !== run.at) flakes = []
      at = run.at
      if (run.freeze === 0) {
        for (const flake of flakes) {
          flake.age += 1
          flake.vx *= 0.95
          flake.vy *= 0.9
          flake.x += flake.vx + Math.sin(flake.age / 9 + flake.turn) * 0.9
          flake.y += flake.vy + 0.5 + flake.age * 0.018
        }
        flakes = flakes.filter(({ age }) => age < LASTS)
        const foe = run.hunter?.foe
        if (foe && isHere(run) && isBat(foe) && run.step % EVERY === 0) {
          const { x, y, height, vx } = foe
          const aside = (Math.sin(run.step * 1.7) * WIDE) / 2
          const from = { x: x + aside, y: y - height / 2 + 8 }
          flakes.push({ ...from, vx: vx * 0.25, vy: 0, age: 0, turn: run.step })
        }
        const isBursting =
          foe &&
          isHere(run) &&
          ((foe.attack === "dons" && foe.moodSteps === BURSTS_AT) ||
            (foe.attack === "sheds" && foe.moodSteps === FLIES_AT))
        if (isBursting) flakes.push(...showers(foe, run.step))
      }
      view.clear()
      flakes.forEach(({ x, y, age, turn }) => {
        const size = 8 * Math.min(1, (LASTS - age) / 20)
        // It turns as it falls, and is thin from the side.
        const wide = size * Math.abs(Math.cos(age / 6 + turn)) + 1
        view.poly([x, y - size, x + wide, y, x, y + size, x - wide, y])
        view.fill(COLORS[turn % COLORS.length])
        view.stroke({ color: INK, width: 1.6 })
      })
    },
  }
}
