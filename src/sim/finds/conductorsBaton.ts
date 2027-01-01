import { isStoneAt } from "@/src/sim/grid"
import { ownStats } from "@/src/sim/ringers"
import { createBolt } from "@/src/sim/heroes/knacks/garden/bolts"
import { mouthOf } from "@/src/sim/heroes/knacks/garden/flower"
import { strengthOfLight } from "@/src/sim/heroes/knacks/garden/lantern"
import {
  gatherSteps,
  isGathered,
  wayOfLight,
} from "@/src/sim/heroes/styles/foxglove"
import type { Find } from "./find"
import { gainOf } from "./themes"

/** How strong the light of each flower is, against hers. */
const PART = 0.45
const LIGHTS = ["light", "full light"]

export const conductorsBaton: Find = {
  name: "The Conductor's Lost Baton",
  line: "The flowers found it. They have strong feelings about tempo.",
  does: "Your flowers throw light along with you.",
  more: "They throw it the way you aim.",
  theme: "helpers",
  hero: "foxglove",
  on: {
    knack(run, { hero: name, what }) {
      const { hero, stats, events } = run
      const { knack } = hero
      if (name !== "foxglove" || !LIGHTS.includes(what)) return
      if (knack?.of !== "foxglove") return
      const { grid } = run.rooms[run.at]
      const isFull = isGathered(hero, stats)
      const part = Math.min(1, hero.charge / gatherSteps(stats))
      const strength = strengthOfLight(run, isFull, part)
      const all = knack.flowers.map(({ id }) => id)
      for (const flower of knack.flowers) {
        const from = mouthOf(flower)
        if (isStoneAt(grid, from.x, from.y)) continue
        const bolt = createBolt({
          id: knack.nextBolt,
          ...from,
          way: wayOfLight(hero, grid),
          reach: ownStats(run).reach,
          damage: strength * PART * (1 + gainOf(run, "helpers")),
          isFull,
          effort: 0,
          helpings: 0,
        })
        // It is of the flowers already: no other makes more of it.
        knack.bolts.push({ ...bolt, isSplit: true, fed: [...all] })
        knack.nextBolt += 1
        const force = isFull ? 1 : 0
        const told = {
          type: "knack",
          hero: "foxglove",
          what: "chorus",
        } as const
        events.push({ ...told, force, ...from })
      }
    },
  },
}
