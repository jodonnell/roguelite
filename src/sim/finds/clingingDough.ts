import type { Cloud } from "@/src/sim/flour"
import { foeWith } from "@/src/sim/foes/foe"
import type { Find } from "./find"
import { foesNear, tell } from "./harm"

/** A foe has to be this far in the flour for it to stick. */
const DEEP = 0.7
/** It hangs around the head of what is small, and not in the ground. */
const OVER_GROUND = 0.75

/** The miller's flour is wet, and has whoever it meets carry it about. */
export const clingingDough: Find = {
  name: "Clinging Dough",
  line: "It has never let go of anybody, and it isn't going to start.",
  does: "Flour sticks to enemies and goes with them.",
  theme: "helpers",
  hero: "miller",
  step(run) {
    const { knack } = run.hero
    if (knack?.of !== "miller" || run.freeze > 0) return
    const { clouds } = knack
    const isTaken = (id: number) => clouds.some(({ on }) => on === id)
    const stick = (cloud: Cloud) => {
      const met = foesNear(run, cloud, cloud.reach * DEEP).find(
        ({ id, safeSteps }) => safeSteps === 0 && !isTaken(id),
      )
      if (!met) return
      cloud.on = met.id
      tell(run, "clingingDough", cloud, 0)
    }
    for (const cloud of clouds) {
      if (cloud.on === null) stick(cloud)
      const foe = foeWith(run, cloud.on)
      if (!foe) {
        cloud.on = null
        continue
      }
      const up = Math.max(foe.height / 2, cloud.reach * OVER_GROUND)
      Object.assign(cloud, { x: foe.x, y: foe.y - up, vx: 0, vy: 0 })
      // Whoever runs about with it wears it out sooner.
      cloud.age += 1
    }
  },
}
