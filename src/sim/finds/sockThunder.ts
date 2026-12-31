import type { Run } from "@/src/sim/state"
import type { Find } from "./find"
import {
  foesNear,
  heroMiddle,
  hit,
  isRested,
  mightOf,
  putThing,
  rest,
} from "./harm"
import { isInSteam } from "./quarrelsomeKettle"

const REACH = 620
const MOST_BOLTS = 3
const BOLT = 1.1
const BOLT_LASTS = 14
/** Until there is thunder in the sock again. */
const GATHERS = 60

const thunder = (run: Run) => {
  if (!isRested(run, "sockThunder")) return
  const near = foesNear(run, heroMiddle(run), REACH).slice(0, MOST_BOLTS)
  if (near.length > 0) rest(run, "sockThunder", GATHERS)
  for (const foe of near) {
    const { x, y } = foe
    putThing(run, { find: "sockThunder", x, y, lasts: BOLT_LASTS })
    // Steam leads it well.
    const part = isInSteam(run, foe) ? 2 * BOLT : BOLT
    hit(run, foe, mightOf(run) * part, run.hero.x)
  }
}

export const sockThunder: Find = {
  name: "Thunder in a Sock",
  line: "Somebody darned it shut. Somebody else keeps jumping on it.",
  does: "A plunge that hits or lands lets lightning out at up to three foes, once a second. It strikes twice as hard in steam.",
  on: { slam: thunder, bounce: thunder },
}
