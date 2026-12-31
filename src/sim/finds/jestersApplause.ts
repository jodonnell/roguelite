import { isAtTrick } from "@/src/sim/champions/champion"
import { setMood } from "@/src/sim/foes/foe"
import { kindOf } from "@/src/sim/stepFoes"
import type { Find } from "./find"
import { foesNear, tell } from "./harm"

const CLAP_STEPS = 56
/** Whoever is heavier than this has no sense of humor. */
const MERRY_WEIGHT = 5

export const jestersApplause: Find = {
  name: "Applause for a Jester",
  line: "Kept in a tin since his last joke, which was not his best.",
  does: "When a foe falls, the others stop for a moment to clap. The very heavy ones don't.",
  on: {
    foeFell(run, { x, y }) {
      for (const foe of foesNear(run, { x, y }, Infinity)) {
        const isMerry = kindOf(foe.kind).weight < MERRY_WEIGHT
        // Nothing breaks off the trick of a champion.
        if (!isMerry || foe.safeSteps > 0 || isAtTrick(foe)) continue
        foe.stunSteps = Math.max(foe.stunSteps, CLAP_STEPS)
        setMood(foe, "idle")
        tell(run, "jestersApplause", { x: foe.x, y: foe.y - foe.height }, 40)
      }
    },
  },
}
