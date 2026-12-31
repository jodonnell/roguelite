import { foeOf } from "@/src/sim/finds/harm"
import { hurtFoe } from "@/src/sim/hurt"
import { middleOf, show } from "@/src/sim/tricks/around"
import { at, memoryOf, type Trick } from "./trick"

/** For so long a foe is still talked about, and as far as this. */
const TALKED_STEPS = 300
const HEARD_WITHIN = 1000
const PARTS = [0.35, 0.5, 0.5]
const HEARERS = [1, 1, 3]

/** Those that were hit last, the very last of them first. */
export const gossipOf = memoryOf("gossip", () => ({
  heard: [] as { id: number; step: number }[],
}))

export const gossip: Trick = {
  hit(run, { foe, damage }, level) {
    const memory = gossipOf(run)
    const others = memory.heard.filter(
      ({ id, step }) => id !== foe.id && run.step - step < TALKED_STEPS,
    )
    memory.heard = [{ id: foe.id, step: run.step }, ...others]
    for (const { id } of others.slice(0, at(level, HEARERS))) {
      const other = foeOf(run, id)
      if (!other || Math.hypot(other.x - foe.x, other.y - foe.y) > HEARD_WITHIN)
        continue
      show(run, "gossip", "tells", middleOf(foe), 0, middleOf(other))
      const way = other.x < foe.x ? -1 : 1
      hurtFoe(run, other, damage * at(level, PARTS), way, { isLight: true })
    }
  },
}
