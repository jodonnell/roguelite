import type { Run } from "@/src/sim/state"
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
const EGG_GOLD = 20
const MOST_EGGS = 5
const BREWS_FOR = 40
const REACH = 185
const BURST = 1.8

type Place = Readonly<{ x: number; y: number }>

const eggsOf = (tally: number) => Math.floor(tally / EGG_GOLD)

/** An egg of gold bursts here. */
export const crackEgg = (run: Run, { x, y }: Place) => {
  tell(run, "gandersCough", { x, y }, REACH)
  for (const foe of foesNear(run, { x, y }, REACH)) {
    hit(run, foe, mightOf(run) * BURST, x)
  }
}

/** Puts an egg here that is about to burst. */
export const layEgg = (run: Run, { x, y }: Place) =>
  putThing(run, {
    find: "gandersCough",
    x,
    y,
    reach: REACH,
    lasts: BREWS_FOR,
  })

export const gandersCough: Find = {
  name: "The Gander's Cough",
  line: "He swallowed something golden once, and has never been well since.",
  does: `Every ${EGG_GOLD} gold you pick up make an egg, and you can carry ${MOST_EGGS}. A jump among foes leaves one behind, and it bursts.`,
  about: "gold",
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
      layEgg(run, { x, y: y - 24 })
    },
  },
  move(run, egg) {
    if (egg.age === BREWS_FOR) crackEgg(run, egg)
  },
  count: (run) => eggsOf(tallyOf(run, "gandersCough")),
}
