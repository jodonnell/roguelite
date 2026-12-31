import type { Find } from "./find"
import { foesNear, mightOf, nip, setTally, tallyOf, tell } from "./harm"

const MOST_BOUNCES = 5
/** Of a blow, for each bounce so far. */
const PUFF = 0.3
const REACH = 110
const REACH_GROWS = 16

export const duchessCushion: Find = {
  name: "The Duchess's Cushion",
  line: "She never sat on it twice. It wouldn't let her.",
  does: "Each bounce of a plunge bursts around you, harder every time. After the fifth, or if you land, it begins anew.",
  about: "plunges",
  on: {
    bounce(run, bounce) {
      const bounces = (tallyOf(run, "duchessCushion") % MOST_BOUNCES) + 1
      setTally(run, "duchessCushion", bounces)
      const reach = REACH + REACH_GROWS * bounces
      tell(run, "duchessCushion", bounce, reach)
      // It doesn't throw them, as the next bounce needs somebody to land on.
      for (const foe of foesNear(run, bounce, reach)) {
        nip(run, foe, mightOf(run) * PUFF * bounces, bounce.x)
      }
    },
  },
  step(run) {
    if (run.hero.isGrounded) setTally(run, "duchessCushion", 0)
  },
  count: (run) => tallyOf(run, "duchessCushion"),
}
