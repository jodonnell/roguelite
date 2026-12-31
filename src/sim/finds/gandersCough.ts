import type { Find } from "./find"
import {
  foesNear,
  hit,
  mightOf,
  putThing,
  setTally,
  tallyOf,
  tell,
} from "./harm"

/** So much gold makes an egg. */
const EGG_GOLD = 30
const MOST_EGGS = 3
const BREWS_FOR = 40
const REACH = 185
const BURST = 1.8

const eggsOf = (tally: number) => Math.floor(tally / EGG_GOLD)

export const gandersCough: Find = {
  name: "The Gander's Cough",
  line: "He swallowed something golden once, and has never been well since.",
  does: `Every ${EGG_GOLD} gold you pick up make an egg, and you can carry ${MOST_EGGS}. If there are foes, a jump leaves one behind, and it bursts.`,
  on: {
    coin(run, { value }) {
      const most = (MOST_EGGS + 1) * EGG_GOLD - 1
      const before = tallyOf(run, "gandersCough")
      setTally(run, "gandersCough", Math.min(most, before + value))
    },
    jump(run, { x, y }) {
      const tally = tallyOf(run, "gandersCough")
      if (eggsOf(tally) === 0 || run.rooms[run.at].foes.length === 0) return
      setTally(run, "gandersCough", tally - EGG_GOLD)
      putThing(run, {
        find: "gandersCough",
        x,
        y: y - 24,
        reach: REACH,
        lasts: BREWS_FOR,
      })
    },
  },
  move(run, egg) {
    if (egg.age < BREWS_FOR) return
    tell(run, "gandersCough", egg, REACH)
    for (const foe of foesNear(run, egg, REACH)) {
      hit(run, foe, mightOf(run) * BURST, egg.x)
    }
  },
  count: (run) => eggsOf(tallyOf(run, "gandersCough")),
}
