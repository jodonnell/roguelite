import type { Run } from "@/src/sim/state"
import { spillCake } from "@/src/sim/loot"
import type { Find } from "./find"
import {
  foesNear,
  hasFind,
  hasJustWon,
  heroMiddle,
  mightOf,
  nip,
  setTally,
  tallyOf,
  tell,
} from "./harm"

export const TABLE_COST = 8
/** How far it is told of when it serves something. */
export const SERVES_REACH = 90
/** For so many steps among foes the hero is large. */
const LARGE_STEPS = 900
const FORCE = 2
export const LARGE = 1.35
const QUAKE_REACH = 230
const QUAKE = 0.7

export const isLarge = (run: Run): boolean =>
  hasFind(run, "tableForOne") && tallyOf(run, "tableForOne") > 0

const quake = (run: Run) => {
  if (!isLarge(run)) return
  const from = { x: run.hero.x, y: run.hero.y }
  tell(run, "tableForOne", from, QUAKE_REACH)
  for (const foe of foesNear(run, from, QUAKE_REACH)) {
    if (foe.isGrounded) nip(run, foe, mightOf(run) * QUAKE, from.x)
  }
}

/** Whether a cake was more than the hero needed. `saved` tells if it was well before. */
const isTooMuch = ({ events, finds }: Run) =>
  finds.saved.tableForOne === 1 && events.some(({ type }) => type === "cake")

export const tableForOne: Find = {
  name: "A Table for One",
  line: "It lays itself, and adds itself to the bill.",
  does: `Every room you win serves a cake for ${TABLE_COST} gold. Eat one with all your health, and you grow large: twice as strong, and the floor shakes.`,
  theme: "thorns",
  on: {
    foeFell(run, { x, y }) {
      if (!hasJustWon(run) || run.gold < TABLE_COST) return
      run.gold -= TABLE_COST
      tell(run, "tableForOne", { x, y }, SERVES_REACH)
      spillCake(run, x, y)
    },
    land: quake,
    slam: quake,
  },
  step(run) {
    const { hero, stats, finds, rooms, at } = run
    if (isTooMuch(run)) {
      setTally(run, "tableForOne", LARGE_STEPS)
      tell(run, "tableForOne", heroMiddle(run), 160)
    }
    finds.saved.tableForOne = hero.health >= stats.health ? 1 : 0
    if (!isLarge(run)) return
    // It keeps until there is somebody to see it.
    if (rooms[at].foes.length > 0) {
      setTally(run, "tableForOne", tallyOf(run, "tableForOne") - 1)
    }
    finds.force *= FORCE
    finds.stretch *= LARGE
  },
  count: (run) => Math.ceil(tallyOf(run, "tableForOne") / 60),
}
