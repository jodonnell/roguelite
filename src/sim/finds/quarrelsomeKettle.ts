import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import type { Find } from "./find"
import { foesNear, heroMiddle, mightOf, nip, putThing } from "./harm"

export const STEAM_REACH = 115
const STEAM_LASTS = 96
/** It scalds once in so many steps, and takes this part of a blow. */
const SCALD_STEPS = 24
const SCALD = 0.2

/** Whether a foe stands in steam. Thunder likes that. */
export const isInSteam = (run: Run, foe: Foe): boolean =>
  run.finds.things.some(
    (thing) =>
      thing.find === "quarrelsomeKettle" &&
      foesNear(run, thing, thing.reach).includes(foe),
  )

export const quarrelsomeKettle: Find = {
  name: "The Quarrelsome Kettle",
  line: "It boils over at the least thing. You need only run past it.",
  does: "A dash leaves a cloud of steam that scalds foes. You can dash.",
  change(stats) {
    stats.dashes = Math.max(1, stats.dashes)
  },
  on: {
    dash(run) {
      putThing(run, {
        find: "quarrelsomeKettle",
        ...heroMiddle(run),
        reach: STEAM_REACH,
        lasts: STEAM_LASTS,
      })
    },
  },
  move(run, cloud) {
    if (cloud.age % SCALD_STEPS !== SCALD_STEPS / 2) return
    for (const foe of foesNear(run, cloud, cloud.reach)) {
      nip(run, foe, mightOf(run) * SCALD, cloud.x)
    }
  },
}
