import { isAtTrick } from "@/src/sim/champions/champion"
import type { Foe } from "@/src/sim/foes/foe"
import { natureOf } from "@/src/sim/stepFoes"

/** From this weight on nothing that a weapon does sends a foe anywhere. */
const HEAVY = 5

export const isHeavy = (foe: Foe) =>
  !!foe.reign || natureOf(foe).weight >= HEAVY || isAtTrick(foe)
