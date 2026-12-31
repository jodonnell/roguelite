import type { Find } from "./find"
import { isShielded } from "./eggshellCrown"
import {
  foesNear,
  heroMiddle,
  mightOf,
  nip,
  putThing,
  setTally,
  tallyOf,
  tell,
} from "./harm"

const REACH = 170
export const MOST_FLAMES = 8
const BURN_STEPS = 24
/** What each flame adds to a burn, as a part of a blow. */
const BURN = 0.1

export const lastCandleEnd: Find = {
  name: "The Last Candle-End",
  line: "It lights the next one, which lights the next one.",
  does: `Each foe that falls lights a cold flame around you, up to ${MOST_FLAMES}. They burn all who come near. A wound blows them out.`,
  about: "unhurt",
  on: {
    foeFell(run, { x, y, rank }) {
      const flames = tallyOf(run, "lastCandleEnd")
      if (rank === "copy" || flames >= MOST_FLAMES) return
      setTally(run, "lastCandleEnd", flames + 1)
      tell(run, "lastCandleEnd", { x, y }, 60)
    },
    heroHurt(run) {
      if (tallyOf(run, "lastCandleEnd") === 0 || isShielded(run)) return
      setTally(run, "lastCandleEnd", 0)
      tell(run, "lastCandleEnd", heroMiddle(run), 0)
    },
  },
  step(run) {
    const isBurning = run.finds.things.some(
      ({ find }) => find === "lastCandleEnd",
    )
    if (isBurning || tallyOf(run, "lastCandleEnd") === 0) return
    putThing(run, {
      find: "lastCandleEnd",
      ...heroMiddle(run),
      reach: REACH,
      lasts: Infinity,
    })
  },
  move(run, fire) {
    const { x, y } = heroMiddle(run)
    fire.x = x
    fire.y = y
    const flames = tallyOf(run, "lastCandleEnd")
    if (flames === 0) fire.lasts = 0
    else if (fire.age % BURN_STEPS === 0) {
      for (const foe of foesNear(run, fire, REACH)) {
        nip(run, foe, mightOf(run) * BURN * flames, x)
      }
    }
  },
  count: (run) => tallyOf(run, "lastCandleEnd"),
}
