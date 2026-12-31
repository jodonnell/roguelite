import { isAtTrick } from "@/src/sim/champions/champion"
import { freshSpell } from "@/src/sim/conjure"
import { setMood } from "@/src/sim/foes/foe"
import { pick } from "@/src/sim/random"
import type { ShotLook } from "@/src/sim/shots"
import { kindOf } from "@/src/sim/stepFoes"
import { burst } from "@/src/sim/stepShots"
import { serveBack } from "./cheatingRacket"
import type { Find } from "./find"
import { foesNear, heroMiddle, tell } from "./harm"

const HEARD = 1200
const STILL_STEPS = 130
/** The heavy ones and champions only wait to hear who that was. */
const HEAVY = 5
const STILL_HEAVY = 45
/** These belong to somebody who isn't done with them. */
const BELONGS: readonly ShotLook[] = ["button", "chick"]

export const librariansShush: Find = {
  name: "The Librarian's Shush",
  line: "Taken from the reading room, where it had been since before the books.",
  does: "Cast a found spell, and all foes keep quite still for two seconds, and their shots drop. It brings a spell if you have none.",
  about: "spells",
  found(run) {
    if (run.spell || run.unread.length === 0) return
    const name = pick(run, run.unread)
    run.unread = run.unread.filter((other) => other !== name)
    run.spell = freshSpell(name)
    const { x, y } = heroMiddle(run)
    run.events.push({
      type: "spell",
      spell: name,
      deed: "taken",
      x,
      y,
      reach: 0,
    })
  },
  on: {
    spell(run, { deed }) {
      if (deed !== "cast") return
      const from = heroMiddle(run)
      tell(run, "librariansShush", from, 620)
      for (const foe of foesNear(run, from, HEARD)) {
        if (foe.safeSteps > 0) continue
        const isHeavy = kindOf(foe.kind).weight >= HEAVY || foe.reign !== null
        const steps = isHeavy ? STILL_HEAVY : STILL_STEPS
        foe.heldSteps = Math.max(foe.heldSteps, steps)
        if (isAtTrick(foe) || isHeavy) continue
        foe.vx = 0
        foe.vy = 0
        setMood(foe, "idle")
      }
      for (const shot of run.shots) {
        if (shot.isFriendly || BELONGS.includes(shot.look)) continue
        if (!serveBack(run, shot)) burst(run, shot)
      }
    },
  },
}
