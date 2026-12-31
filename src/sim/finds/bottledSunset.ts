import { spillGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Find } from "./find"
import {
  foesNear,
  hasJustWon,
  heroMiddle,
  hit,
  mightOf,
  putThing,
  setTally,
  tallyOf,
  tell,
} from "./harm"

/** First the next room is seen, then the cork comes out. */
const CORK_STEPS = 34
const BURST = 1.3
/** For how long the sun goes down. */
const EVENING_STEPS = 600
const HANGS = 230

/** Whether the golden hour lasts, in which everybody is worth more. */
export const isGolden = ({ finds }: Run): boolean =>
  finds.things.some(({ find }) => find === "bottledSunset")

export const bottledSunset: Find = {
  name: "A Bottled Sunset",
  line: "Best drunk by evening. It says so, faintly, in orange.",
  does: "Bottles the light of a room you win. In the next it bursts on every foe, and until the sun is down, all who fall pay double.",
  about: "wins",
  on: {
    foeFell(run, { x, y, kind, rank }) {
      if (isGolden(run) && rank !== "copy") {
        spillGold(run, kindOf(kind).gold, x, y)
      }
      if (hasJustWon(run)) setTally(run, "bottledSunset", 1)
    },
  },
  step(run) {
    const steps = tallyOf(run, "bottledSunset")
    const foes = foesNear(run, heroMiddle(run), Infinity)
    if (steps === 0 || foes.length === 0) return
    setTally(run, "bottledSunset", steps + 1)
    if (steps < CORK_STEPS) return
    setTally(run, "bottledSunset", 0)
    const { x, y } = heroMiddle(run)
    run.finds.things = run.finds.things.filter(
      ({ find }) => find !== "bottledSunset",
    )
    putThing(run, {
      find: "bottledSunset",
      x,
      y: y - HANGS,
      reach: HANGS,
      lasts: EVENING_STEPS,
    })
    tell(run, "bottledSunset", { x, y }, 900)
    for (const foe of foes) hit(run, foe, mightOf(run) * BURST, run.hero.x)
  },
  count: (run) => Math.min(1, tallyOf(run, "bottledSunset")),
}
