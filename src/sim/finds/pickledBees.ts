import type { Run } from "@/src/sim/state"
import type { Find } from "./find"
import {
  foeOf,
  foesNear,
  heroMiddle,
  hit,
  mightOf,
  putThing,
  setTally,
  tallyOf,
  tell,
} from "./harm"

const MOST_BEES = 9
const BEES = { jar: 3, chest: 4, trove: 6, hoard: 4 }
const SEES = 480
/** One sets off after the other. */
const EVERY_STEPS = 9
const SPEED = 15
const FLIES_FOR = 90
const STING = 0.55

const keep = (run: Run, bees: number) =>
  setTally(run, "pickledBees", Math.min(MOST_BEES, bees))

export const pickledBees: Find = {
  name: "Pickled Bees",
  line: "They have been in the vinegar for years, and blame everybody.",
  does: "Whatever you break has bees in it. They stay with you until they see a foe, and each stings once.",
  theme: "helpers",
  on: {
    propHit(run, { prop, isBroken, x, y }) {
      if (!isBroken) return
      keep(run, tallyOf(run, "pickledBees") + BEES[prop])
      tell(run, "pickledBees", { x, y }, 70)
    },
  },
  step(run) {
    const bees = tallyOf(run, "pickledBees")
    if (bees === 0 || run.step % EVERY_STEPS !== 0) return
    const from = heroMiddle(run)
    const foe = foesNear(run, from, SEES).find(({ safeSteps }) => !safeSteps)
    if (!foe) return
    keep(run, bees - 1)
    putThing(run, {
      find: "pickledBees",
      ...from,
      foe: foe.id,
      lasts: FLIES_FOR,
    })
  },
  move(run, bee) {
    const from = heroMiddle(run)
    const foe = foeOf(run, bee.foe) ?? foesNear(run, bee, SEES)[0]
    // If there is nobody left, it comes back.
    const to = foe ? { x: foe.x, y: foe.y - foe.height / 2 } : from
    const x = to.x - bee.x
    const y = to.y - bee.y
    const away = Math.hypot(x, y)
    const part = Math.min(1, SPEED / (away || 1))
    bee.facing = x < 0 ? -1 : 1
    bee.x += x * part
    bee.y += y * part
    if (away > SPEED && bee.age < bee.lasts) return
    bee.lasts = 0
    if (!foe) keep(run, tallyOf(run, "pickledBees") + 1)
    else if (away <= SPEED) hit(run, foe, mightOf(run) * STING, from.x)
  },
  count: (run) => tallyOf(run, "pickledBees"),
}
