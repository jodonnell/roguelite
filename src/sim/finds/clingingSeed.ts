import { type Box, overlaps } from "@/src/sim/body"
import { openFlower, plantOn } from "@/src/sim/heroes/knacks/foxglove"
import type { Find } from "./find"
import { boxesOf } from "@/src/sim/stepFoes"

/** So much room a seed takes as it flies. */
const SEED = 18

export const clingingSeed: Find = {
  name: "The Seed That Clings",
  line: "It has been to six weddings, always on somebody's back.",
  does: "Your seeds take root on enemies.",
  more: "A second one makes the flower grab them.",
  theme: "thorns",
  hero: "foxglove",
  step(run) {
    const { knack } = run.hero
    if (knack?.of !== "foxglove") return
    for (const seed of knack.seeds) {
      const box: Box = {
        left: Math.min(seed.x, seed.wasX) - SEED,
        right: Math.max(seed.x, seed.wasX) + SEED,
        top: Math.min(seed.y, seed.wasY) - SEED,
        bottom: Math.max(seed.y, seed.wasY) + SEED,
      }
      const foe = run.rooms[run.at].foes.find(
        (one) =>
          !one.isCopy &&
          one.safeSteps === 0 &&
          boxesOf(one).some((part) => overlaps(box, part)),
      )
      if (!foe) continue
      knack.seeds = knack.seeds.filter((other) => other !== seed)
      const grown = knack.flowers.find(({ on }) => on?.foe === foe.id)
      if (grown) openFlower(run, grown)
      else plantOn(knack, run, seed, foe)
    }
  },
}
