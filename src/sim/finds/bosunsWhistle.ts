import {
  bodyOf,
  type Load,
  SNAP_STEPS,
} from "@/src/sim/heroes/knacks/boat/load"
import { isAway } from "@/src/sim/heroes/knacks/angler"
import { middleOf } from "@/src/sim/body"
import { foeWith } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import type { Find } from "./find"
import { foesNear, helpOf, heroMiddle, nip, tell } from "./harm"

/** Each of them snaps once in so many steps, one after the other. */
const EVERY = 36
const APART = 12
const REACH = 165
const SNAP = 0.4

const snap = (run: Run, load: Load) => {
  const { knack } = run.hero
  const body = bodyOf(run, load)
  if (!body || knack?.of !== "angler") return
  const at = middleOf(body)
  const foe = foesNear(run, at, REACH).find(
    (one) => one.safeSteps === 0 && !isAway(knack, one),
  )
  if (!foe) return
  const to = middleOf(foe)
  const rider = load.look === "foe" ? foeWith(run, load.foe) : undefined
  if (rider) rider.facing = to.x < at.x ? -1 : 1
  const far = Math.hypot(to.x - at.x, to.y - at.y) || 1
  load.snap = {
    left: SNAP_STEPS,
    x: (to.x - at.x) / far,
    y: (to.y - at.y) / far,
  }
  tell(run, "bosunsWhistle", at, 0)
  nip(run, foe, helpOf(run) * SNAP, at.x)
}

export const bosunsWhistle: Find = {
  name: "Bosun's Whistle",
  line: "Two short, one long: everybody aboard is crew now. Even the boot.",
  does: "Whatever rides your boat snaps at near enemies.",
  more: "They stay aboard until the fight is over.",
  theme: "helpers",
  hero: "angler",
  // It is tried out at once.
  found: (run) => tell(run, "bosunsWhistle", heroMiddle(run), 90),
  step(run) {
    const { knack } = run.hero
    if (knack?.of !== "angler" || knack.phase === "dive") return
    for (const [i, load] of knack.boat.entries()) {
      if ((run.step + i * APART) % EVERY === 0) snap(run, load)
    }
  },
}
