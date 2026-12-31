import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { foesNear, hasFind, hit, mightOf, putThing, tell } from "./harm"

const BOLT = 1.1
const BOLT_LASTS = 14
/** How large its light is where it strikes. */
const BOLT_REACH = 60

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
  tell(run, "sockThunder", { x, y: y - foe.height / 2 }, BOLT_REACH)
  const isWet = hasFind(run, "quarrelsomeKettle") && isInSteam(run, foe)
  hit(run, foe, mightOf(run) * BOLT * (isWet ? 2 : 1), run.hero.x)
}
