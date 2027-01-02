import type { Container } from "pixi.js"
import type { Comfort } from "@/src/session/comfort"
import { isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { createCrowd } from "../things/crowd"
import { dangersIn } from "./dangers"
import { thornsAround } from "./places"
import { thorn, THORN_LONG } from "./thorn"

type ThornsView = Readonly<{
  view: Container
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
}>

/** How far they are out while something only warns. */
const COMING = 0.5
/** They spring out: how fast, and how much of that they keep. */
const PULL = 0.24
const KEPT = 0.62

type Out = { far: number; speed: number }

/** One step of coming out, a little too far at first. */
export const springOut = (out: Out, goal: number) => {
  out.speed = (out.speed + (goal - out.far) * PULL) * KEPT
  out.far += out.speed
}

/** Danger told by shape: whatever strikes has thorns, for eyes that don't see its glow. */
export const createThornsView = (
  comfort: Pick<Comfort, "hasThorns">,
): ThornsView => {
  const crowd = createCrowd([thorn])
  let all = new Map<object, Out>()

  return {
    view: crowd.view,
    step(run) {
      if (run.freeze > 0) return
      const still = new Map<object, Out>()
      if (comfort.hasThorns) {
        for (const { by, isComing } of dangersIn(run)) {
          const out = all.get(by) ?? { far: 0, speed: 0 }
          springOut(out, isComing ? COMING : 1)
          still.set(by, out)
        }
      }
      all = still
    },
    draw(run, alpha) {
      const { grid } = run.rooms[run.at]
      if (comfort.hasThorns) {
        const dangers = dangersIn(run, alpha)
        const parts = dangers.flatMap(({ by, boxes }) =>
          boxes.map((box) => ({ box, far: all.get(by)?.far ?? 0 })),
        )
        const places = thornsAround(parts.map(({ box }) => box))
        parts.forEach(({ far }, part) => {
          if (far <= 0.05) return
          for (const { x, y, angle } of places[part]) {
            const [ahead, down] = [Math.sin(angle), -Math.cos(angle)]
            const half = THORN_LONG / 2
            // None grows into the floor or a wall.
            if (isStoneAt(grid, x + ahead * half, y + down * half)) continue
            crowd.put(thorn, { x, y, angle, high: far })
          }
        })
      }
      crowd.finish()
    },
  }
}
