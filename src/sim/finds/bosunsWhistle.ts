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
import { foesNear, helpOf, heroMiddle, hit, nip, tell } from "./harm"

/** One after the other, and each in its own way. */
const APART = 20
/** It goes nearly to whom it bites, so that one sees whom it means. */
const SNAPS_FAR = { least: 45, most: 190, off: 70 }

type Bite = Readonly<{
  every: number
  reach: number
  /** What it takes, as a part of what a helper does. */
  part: number
  /** It throws whom it gets. The others only take something, or nobody could strike. */
  kicks?: boolean
  /** No guard stops it. */
  isSure?: boolean
}>
const BITES: Readonly<Record<Load["look"], Bite>> = {
  foe: { every: 60, reach: 165, part: 0.9 },
  // It is the longest of them, and snaps the most.
  pike: { every: 48, reach: 300, part: 0.7 },
  boot: { every: 96, reach: 165, part: 1.4, kicks: true },
  helmet: { every: 96, reach: 165, part: 1.8, isSure: true },
}

const snap = (run: Run, load: Load) => {
  const { knack } = run.hero
  const body = bodyOf(run, load)
  if (!body || knack?.of !== "angler") return
  const at = middleOf(body)
  const { reach, part, kicks, isSure } = BITES[load.look]
  const foe = foesNear(run, at, reach).find(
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
    far: Math.max(
      SNAPS_FAR.least,
      Math.min(SNAPS_FAR.most, far - SNAPS_FAR.off),
    ),
  }
  tell(run, "bosunsWhistle", at, 0)
  const harm = helpOf(run) * part
  if (kicks) hit(run, foe, harm, at.x)
  else nip(run, foe, harm, at.x, { isSure })
}

export const bosunsWhistle: Find = {
  name: "Bosun's Whistle",
  line: "Two short, one long: everybody aboard is crew now. Even the boot.",
  does: "Whoever rides on your boat bites enemies nearby.",
  more: "So do things. They stay until the fight is over.",
  theme: "helpers",
  hero: "angler",
  // It is tried out at once.
  found: (run) => tell(run, "bosunsWhistle", heroMiddle(run), 90),
  step(run) {
    const { knack } = run.hero
    if (knack?.of !== "angler" || knack.phase === "dive") return
    for (const [i, load] of knack.boat.entries()) {
      const { every } = BITES[load.look]
      if ((run.step + i * APART) % every === 0) snap(run, load)
    }
  },
}
