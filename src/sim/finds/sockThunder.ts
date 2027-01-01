import { foeWith } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import type { Find } from "./find"
import { foesNear, heroMiddle, isRested, rest } from "./harm"
import { strikeLightning } from "./lightning"

const REACH = 620
const MOST_BOLTS = 3
/** Until there is thunder in the sock again, after a plunge and after a crit. */
const GATHERS = 60
const CRACKLES = 14

const thunder = (run: Run) => {
  if (!isRested(run, "sockThunder")) return
  const near = foesNear(run, heroMiddle(run), REACH).slice(0, MOST_BOLTS)
  if (near.length > 0) rest(run, "sockThunder", GATHERS)
  for (const foe of near) strikeLightning(run, foe)
}

export const sockThunder: Find = {
  name: "Thunder in a Sock",
  line: "Somebody darned it shut. Somebody else keeps jumping on it.",
  does: "Plunges and crits call down lightning.",
  more: "A crit is a hit with double damage.",
  theme: "crits",
  on: {
    slam: thunder,
    bounce: thunder,
    foeHit(run, { foe: id, isCrit, x, y }) {
      if (!isCrit || !isRested(run, "sockThunder")) return
      const foe = foeWith(run, id) ?? foesNear(run, { x, y }, REACH)[0]
      if (!foe) return
      rest(run, "sockThunder", CRACKLES)
      strikeLightning(run, foe)
    },
  },
}
