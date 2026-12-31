import type { Find } from "./find"
import { foesNear, heroMiddle, hit, mightOf, putThing, tell } from "./harm"

/** The needles fly so fast, for so long. */
const SPEED = 24
const FLY_STEPS = 18
const PRICK = 2

export const duchessCushion: Find = {
  name: "The Duchess's Cushion",
  line: "She never sat on it twice. It wouldn't let her.",
  does: "Get hurt: needles fly at every enemy nearby.",
  theme: "thorns",
  on: {
    heroHurt(run) {
      if (run.ending) return
      const from = heroMiddle(run)
      tell(run, "duchessCushion", from, 0)
      putThing(run, { find: "duchessCushion", ...from, lasts: FLY_STEPS })
    },
  },
  move(run, ring) {
    ring.reach += SPEED
    for (const foe of foesNear(run, ring, ring.reach)) {
      if (ring.struck.includes(foe.id)) continue
      ring.struck.push(foe.id)
      hit(run, foe, mightOf(run) * PRICK, ring.x)
    }
  },
}
