import type { Run } from "@/src/sim/state"
import { feed } from "@/src/sim/tricks/honey"
import { isFighting } from "./fight"
import type { Find } from "./find"
import {
  hasFind,
  heroMiddle,
  isRested,
  rest,
  setTally,
  tallyOf,
  tell,
} from "./harm"

const NAME = "leakyBottle"
/** What a hit gives back, as a part of all health, and how soon the next one can. */
const GIVES = 0.03
/** But never less, or a young family wouldn't notice. */
const GIVES_LEAST = 2
const RESTS = 50
/** A wound tears it open. Until it is patched, no hit gives anything back. */
const PATCH_STEPS = 90
/** A hit stops the hole for so long. Then this part runs out every so many steps. */
const HOLDS = 80
const LEAKS = 0.01
const DROP_STEPS = 24
/** It never takes more than leaves this part. */
export const BOTTLE_LEAST = 0.3

const leastOf = ({ stats }: Run) => stats.health * BOTTLE_LEAST

/** Its tally is for how many steps of a fight nobody has been hit. */
export const isLeaking = (run: Run): boolean =>
  hasFind(run, NAME) &&
  tallyOf(run, NAME) > HOLDS &&
  run.hero.health > leastOf(run)

export const leakyBottle: Find = {
  name: "The Leaky Hot-Water Bottle",
  line: "Somebody has to keep it warm. It has chosen you.",
  does: "Your hits heal you, about once a second.",
  more: "Stop hitting in a fight, and your health leaks.",
  theme: "thorns",
  enter: (run) => setTally(run, NAME, 0),
  step(run) {
    if (!isFighting(run)) {
      setTally(run, NAME, 0)
      return
    }
    const dry = tallyOf(run, NAME) + 1
    setTally(run, NAME, dry)
    if (!isLeaking(run) || dry % DROP_STEPS !== 0) return
    const { hero, stats } = run
    const lost = Math.min(hero.health - leastOf(run), stats.health * LEAKS)
    hero.health -= lost
    // One hears it drip.
    tell(run, NAME, heroMiddle(run), 0, -lost)
  },
  on: {
    heroHurt(run) {
      setTally(run, NAME, HOLDS)
      rest(run, NAME, PATCH_STEPS)
    },
    foeHit(run, _, isOwn) {
      if (!isOwn) return
      setTally(run, NAME, 0)
      const { hero, stats } = run
      if (!isRested(run, NAME) || hero.health >= stats.health) return
      rest(run, NAME, RESTS)
      const { health } = hero
      feed(run, Math.max(GIVES_LEAST, Math.round(stats.health * GIVES)))
      const healed = Math.ceil(hero.health - health)
      tell(run, NAME, heroMiddle(run), 34, healed)
    },
  },
}
