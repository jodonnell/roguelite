import { scatterGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import type { Find, Thing } from "./find"
import {
  foeOf,
  foesNear,
  hasFind,
  isRested,
  mightOf,
  nip,
  putThing,
  rest,
  setTally,
  tallyOf,
  tell,
} from "./harm"
import { layEgg } from "./gandersCough"

/** What it wants for a bite, and what it gives back for a whole foe. */
export const BITE_COST = 2
const PAYS = 8
const BITE = 1
/** For so long it chews. */
const CHEWS = 34
const SEES = 460
const RUNS = 15
/** How far behind the hero it sits, and from how near it bites. */
const BEHIND = 78
const SITS = 24
const BITES_FROM = 18
/** With an egg in it: after so many bites. */
const EGG_BITES = 3

const goTo = (purse: Thing, x: number, y: number) => {
  const [across, down] = [x - purse.x, y - purse.y]
  const part = Math.min(1, RUNS / (Math.hypot(across, down) || 1))
  if (Math.abs(across) > 2) purse.facing = across < 0 ? -1 : 1
  purse.x += across * part
  purse.y += down * part
}

const bite = (run: Run, purse: Thing, id: number) => {
  const foe = foeOf(run, id)
  if (!foe) return
  rest(run, "purseWithTeeth", CHEWS)
  run.gold -= BITE_COST
  purse.since = purse.age
  const { x, y } = purse
  tell(run, "purseWithTeeth", { x, y }, 56)
  nip(run, foe, mightOf(run) * BITE, run.hero.x)
  const bites = (tallyOf(run, "purseWithTeeth") + 1) % EGG_BITES
  setTally(run, "purseWithTeeth", bites)
  if (bites === 0 && hasFind(run, "gandersCough")) layEgg(run, { x, y })
  if (!foeOf(run, id) && !foe.isCopy) scatterGold(run, PAYS, x, y)
}

export const purseWithTeeth: Find = {
  name: "The Purse with Teeth",
  line: "It loves gold the way a dog loves slippers.",
  does: `It hops along with you and bites foes by itself. Each bite eats ${BITE_COST} of your gold. If it finishes one off, it spits out ${PAYS}.`,
  about: "gold",
  step(run) {
    const { things } = run.finds
    if (things.some(({ find }) => find === "purseWithTeeth")) return
    const { x, y } = run.hero
    putThing(run, {
      find: "purseWithTeeth",
      x,
      y: y - SITS,
      lasts: Infinity,
    })
  },
  move(run, purse) {
    const { hero } = run
    const foe =
      run.gold >= BITE_COST && isRested(run, "purseWithTeeth")
        ? foesNear(run, hero, SEES).find(({ safeSteps }) => safeSteps === 0)
        : undefined
    if (!foe) {
      goTo(purse, hero.x - hero.facing * BEHIND, hero.y - SITS)
      return
    }
    goTo(purse, foe.x, foe.y - Math.min(SITS, foe.height / 2))
    if (foesNear(run, purse, BITES_FROM).includes(foe)) {
      bite(run, purse, foe.id)
    }
  },
  /** It sulks. */
  isOut: (run) => run.gold < BITE_COST,
}
