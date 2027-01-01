import type { Run } from "@/src/sim/state"
import type { Find } from "./find"
import {
  foesNear,
  hasFind,
  heroMiddle,
  mightOf,
  nip,
  setTally,
  tallyOf,
  tell,
} from "./harm"

/** For so many steps the hero is large. */
const LARGE_STEPS = 600
const FORCE = 2
export const LARGE = 1.35
const QUAKE_REACH = 230
const QUAKE = 0.7

export const isLarge = (run: Run): boolean =>
  hasFind(run, "tableForOne") && tallyOf(run, "tableForOne") > 0

const quake = (run: Run) => {
  if (!isLarge(run)) return
  const from = { x: run.hero.x, y: run.hero.y }
  tell(run, "tableForOne", from, QUAKE_REACH)
  for (const foe of foesNear(run, from, QUAKE_REACH)) {
    if (foe.isGrounded) nip(run, foe, mightOf(run) * QUAKE, from.x)
  }
}

export const tableForOne: Find = {
  name: "A Table for One",
  line: "It has never served anybody who could still use the chair.",
  does: "Get hurt: grow giant, with double damage.",
  more: "It lasts 10 seconds. Your landings shake the floor.",
  theme: "thorns",
  on: {
    heroHurt(run) {
      if (run.ending) return
      setTally(run, "tableForOne", LARGE_STEPS)
      tell(run, "tableForOne", heroMiddle(run), 160)
    },
    land: quake,
    slam: quake,
  },
  step(run) {
    if (!isLarge(run)) return
    setTally(run, "tableForOne", tallyOf(run, "tableForOne") - 1)
    run.finds.force *= FORCE
    run.finds.stretch *= LARGE
  },
  count: (run) => Math.ceil(tallyOf(run, "tableForOne") / 60),
}
