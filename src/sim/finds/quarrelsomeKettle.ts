import type { Run } from "@/src/sim/state"
import { ignite } from "./burn"
import type { Find } from "./find"
import {
  foesNear,
  hasFind,
  heroMiddle,
  mightOf,
  nip,
  putThing,
  tell,
} from "./harm"
import { strikeLightning } from "./lightning"

export const STEAM_REACH = 115
const STEAM_LASTS = 110
/** It scalds once in so many steps, and takes this part of a blow. */
const SCALD_STEPS = 24
const SCALD = 0.2
/** How much faster a jump goes up out of steam. */
const LIFT = 1.25
/** With thunder in it, it strikes when it is so old. */
const STRIKES_AT = 44
const MOST_BOLTS = 3

/** Steam that is under a jump throws it higher. */
const lift = (run: Run) => {
  const { x, y } = heroMiddle(run)
  const isInSteam = run.finds.things.some(
    (thing) =>
      thing.find === "quarrelsomeKettle" &&
      Math.hypot(thing.x - x, thing.y - y) < thing.reach + run.hero.height / 2,
  )
  if (!isInSteam || run.hero.vy >= 0) return
  run.hero.vy *= LIFT
  tell(run, "quarrelsomeKettle", { x, y: run.hero.y }, 70)
}

export const quarrelsomeKettle: Find = {
  name: "The Quarrelsome Kettle",
  line: "It boils over at the least thing. You need only run past it.",
  does: "Your dash leaves steam that burns enemies.",
  more: "Jump in it to fly higher.",
  theme: "fire",
  on: {
    dash(run) {
      tell(run, "quarrelsomeKettle", heroMiddle(run), 0)
      putThing(run, {
        find: "quarrelsomeKettle",
        ...heroMiddle(run),
        reach: STEAM_REACH,
        lasts: STEAM_LASTS,
      })
    },
    jump: lift,
    airJump: lift,
  },
  move(run, cloud) {
    const comet = run.finds.things.find(
      ({ find, since }) => find === "cometOnALeash" && since !== null,
    )
    if (comet) {
      cloud.x = comet.x
      cloud.y = comet.y
    }
    if (cloud.age === STRIKES_AT && hasFind(run, "sockThunder")) {
      const inIt = foesNear(run, cloud, cloud.reach).slice(0, MOST_BOLTS)
      for (const foe of inIt) strikeLightning(run, foe)
    }
    if (cloud.age % SCALD_STEPS !== SCALD_STEPS / 2) return
    for (const foe of foesNear(run, cloud, cloud.reach)) {
      ignite(run, foe)
      nip(run, foe, mightOf(run) * SCALD, cloud.x)
    }
  },
}
