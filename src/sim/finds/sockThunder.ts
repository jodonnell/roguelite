import type { Run } from "@/src/sim/state"
import type { Find } from "./find"
import { foesNear, heroMiddle, isRested, rest } from "./harm"
import { strikeLightning } from "./lightning"

const REACH = 620
const MOST_BOLTS = 3
/** Until there is thunder in the sock again. */
const GATHERS = 60

const thunder = (run: Run) => {
  if (!isRested(run, "sockThunder")) return
  const near = foesNear(run, heroMiddle(run), REACH).slice(0, MOST_BOLTS)
  if (near.length > 0) rest(run, "sockThunder", GATHERS)
  for (const foe of near) strikeLightning(run, foe)
}

export const sockThunder: Find = {
  name: "Thunder in a Sock",
  line: "Somebody darned it shut. Somebody else keeps jumping on it.",
  does: "Come down on a foe or the floor with a plunge, and lightning strikes three foes.",
  about: "plunges",
  on: { slam: thunder, bounce: thunder },
}
