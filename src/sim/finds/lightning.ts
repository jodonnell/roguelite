import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { foesNear, hasFind, hit, mightOf, putThing } from "./harm"

const BOLT = 1.1
const BOLT_LASTS = 14

const isInSteam = (run: Run, foe: Foe): boolean =>
  run.finds.things.some(
    (thing) =>
      thing.find === "quarrelsomeKettle" &&
      foesNear(run, thing, thing.reach).includes(foe),
  )

/** Lightning out of the sock strikes this foe. Steam leads it well. */
export const strikeLightning = (run: Run, foe: Foe) => {
  const { x, y } = foe
  putThing(run, { find: "sockThunder", x, y, lasts: BOLT_LASTS })
  const isWet = hasFind(run, "quarrelsomeKettle") && isInSteam(run, foe)
  hit(run, foe, mightOf(run) * BOLT * (isWet ? 2 : 1), run.hero.x)
}
