import { isAtTrick } from "@/src/sim/champions/champion"
import { setMood } from "@/src/sim/foes/foe"
import { scatterGold } from "@/src/sim/loot"
import { kindOf } from "@/src/sim/stepFoes"
import { isGolden } from "./bottledSunset"
import type { Find } from "./find"
import { foesNear, tell } from "./harm"

const CLAP_STEPS = 70
/** Whoever is heavier than this has no sense of humor. */
const MERRY_WEIGHT = 5
/** Only who is as near as this has seen it. */
const SEES = 1200
/** What each throws, and what it throws in the light of a sunset. */
const COINS = 2
const GOLDEN_COINS = 6

export const jestersApplause: Find = {
  name: "Applause for a Jester",
  line: "Kept in a tin since his last joke, which was not his best.",
  does: "When a foe falls, the others stop, clap and throw coins at you. The very heavy ones don't.",
  theme: "spells",
  on: {
    foeFell(run, { x, y, rank }) {
      for (const foe of foesNear(run, { x, y }, SEES)) {
        const isMerry = kindOf(foe.kind).weight < MERRY_WEIGHT
        // Nothing breaks off the trick of a champion.
        if (!isMerry || foe.safeSteps > 0 || isAtTrick(foe)) continue
        foe.stunSteps = Math.max(foe.stunSteps, CLAP_STEPS)
        setMood(foe, "idle")
        const over = { x: foe.x, y: foe.y - foe.height }
        tell(run, "jestersApplause", over, 40)
        // There is no money in what was only drawn.
        if (rank === "copy" || foe.isCopy) continue
        const coins = isGolden(run) ? GOLDEN_COINS : COINS
        scatterGold(run, coins, foe.x, foe.y - foe.height / 2)
      }
    },
  },
}
