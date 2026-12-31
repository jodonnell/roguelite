import type { Graphics } from "pixi.js"
import { INK } from "@/src/draw/look"
import { placeInStorm } from "@/src/sim/heroes/knacks/beekeeper"
import { STORM_STEPS } from "@/src/sim/finds/teacupStorm"
import type { Run } from "@/src/sim/state"

/** So many steps back one sees where each of them came from. */
const LONG = 15

/** Behind each bee the air is streaked, so that the storm is one thing. */
export const drawStorm = (storm: Graphics, run: Run, time: number) => {
  storm.clear()
  const left = run.finds.tallies.teacupStorm ?? 0
  const { knack } = run.hero
  if (left === 0 || knack?.of !== "beekeeper") return
  const out = Math.min(1, (STORM_STEPS - left) / 8)
  const fade = Math.min(1, left / 14) * out
  knack.bees.forEach(({ task }, i) => {
    if (task !== "home") return
    const at = (back: number) => placeInStorm(run, i, time - 1.5 - back)
    for (const [wide, color, alpha] of [
      [34, INK, 0.4],
      [25, i % 2 ? "#8ab4ec" : "#ffb52a", 0.75],
      [9, "#fff6d0", 0.9],
    ] as const) {
      const outer: number[] = []
      const inner: number[] = []
      for (let k = 0; k <= LONG; k += 1) {
        const [here, next] = [at(k), at(k + 0.5)]
        const long = Math.hypot(next.x - here.x, next.y - here.y) || 1
        const half = (wide / 2) * (1 - k / LONG)
        const [x, y] = [
          (-(next.y - here.y) / long) * half,
          ((next.x - here.x) / long) * half,
        ]
        outer.push(here.x + x, here.y + y)
        inner.unshift(here.x - x, here.y - y)
      }
      storm.poly([...outer, ...inner]).fill({ color, alpha: alpha * fade })
    }
  })
}
