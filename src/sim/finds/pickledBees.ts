import { foeWith } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import type { Find } from "./find"
import {
  foesNear,
  helpOf,
  heroMiddle,
  isRested,
  nip,
  type Place,
  putThing,
  rest,
  tell,
} from "./harm"

const MOST_BEES = 9
/** However fast the hero hits, one leaves the jar after the other. */
const RESTS = 10
/** First it gets out of there, and is angry then. */
const RISES = 20
const SEES = 700
const SPEED = 15
const FLIES_FOR = 200
const STING = 0.5

export const letOut = (run: Run, { x, y }: Place, bees = 1) => {
  const out = run.finds.things.filter(({ find }) => find === "pickledBees")
  for (let i = 0; i < Math.min(bees, MOST_BEES - out.length); i += 1) {
    putThing(run, {
      find: "pickledBees",
      x,
      y,
      // Each flies off another way.
      reach: (out.length + i) % 3,
      lasts: FLIES_FOR,
    })
  }
}

export const pickledBees: Find = {
  name: "Pickled Bees",
  line: "They have been in the vinegar for years, and blame everybody.",
  does: "Every hit lets out a stinging bee.",
  theme: "helpers",
  on: {
    foeHit(run, place, isOwn) {
      if (!isOwn || !isRested(run, "pickledBees")) return
      rest(run, "pickledBees", RESTS)
      tell(run, "pickledBees", place, 0)
      letOut(run, place)
    },
  },
  move(run, bee) {
    if (bee.age <= RISES) {
      bee.x += (bee.reach - 1) * 7
      bee.y -= 6
      return
    }
    const near = () =>
      foesNear(run, bee, SEES).find(({ safeSteps }) => safeSteps === 0)
    const foe = foeWith(run, bee.foe) ?? near()
    bee.foe = foe?.id ?? null
    const from = heroMiddle(run)
    // As long as there is nobody it stays with the hero.
    const to = foe
      ? { x: foe.x, y: foe.y - foe.height / 2 }
      : { x: from.x + (bee.reach - 1) * 70, y: from.y - 90 }
    const x = to.x - bee.x
    const y = to.y - bee.y
    const away = Math.hypot(x, y)
    const part = Math.min(1, SPEED / (away || 1))
    if (Math.abs(x) > 1) bee.facing = x < 0 ? -1 : 1
    bee.x += x * part
    bee.y += y * part
    if (!foe || away > SPEED) return
    bee.lasts = 0
    nip(run, foe, helpOf(run) * STING, from.x)
  },
}
