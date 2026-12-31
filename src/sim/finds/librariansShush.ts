import { isAtTrick } from "@/src/sim/champions/champion"
import { setMood } from "@/src/sim/foes/foe"
import type { ShotLook } from "@/src/sim/shots"
import { kindOf } from "@/src/sim/stepFoes"
import { burst } from "@/src/sim/stepShots"
import type { Find } from "./find"
import { foesNear, heroMiddle, tell } from "./harm"
import { bringSpell } from "./spellbook"

const STILL_STEPS = 120
/** The heavy ones go on with what they were at when it is over. */
const HEAVY = 5
/** These belong to somebody who isn't done with them. */
const BELONGS: readonly ShotLook[] = ["button", "chick"]

export const librariansShush: Find = {
  name: "The Librarian's Shush",
  line: "Taken from the reading room, where it had been since before the books.",
  does: "Your spells freeze all enemies for 2 seconds.",
  more: "Their shots drop to the floor.",
  theme: "spells",
  found: bringSpell,
  on: {
    spell(run, { deed }) {
      if (deed !== "cast") return
      const from = heroMiddle(run)
      tell(run, "librariansShush", from, 620)
      for (const foe of foesNear(run, from, Infinity)) {
        if (foe.safeSteps > 0) continue
        foe.heldSteps = Math.max(foe.heldSteps, STILL_STEPS)
        const isHeavy = kindOf(foe.kind).weight >= HEAVY || foe.reign !== null
        if (isAtTrick(foe) || isHeavy) continue
        foe.vx = 0
        foe.vy = 0
        setMood(foe, "idle")
      }
      for (const shot of run.shots) {
        if (shot.isFriendly || BELONGS.includes(shot.look)) continue
        burst(run, shot)
      }
    },
  },
}
