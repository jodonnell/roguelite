import { overlaps } from "@/src/sim/body"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { blowStats } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import type { Find } from "./find"
import { heroMiddle, hit, mightOf, putThing, setTally, tallyOf } from "./harm"

const BREATHS = 3
const MOST_BREATHS = 6
const REACH = 430
const HIGH = 150
const FLAME = 1.1
const FLAME_STEPS = 18

const windupOf = ({ hero, stats }: Run) => blowStats(hero, stats).windup

/** How far it is this way until a wall, or its whole reach. */
const openAhead = (run: Run): number => {
  const { hero, rooms, at } = run
  const { y } = heroMiddle(run)
  for (let far = 0; far < REACH; far += CELL / 4) {
    if (isStoneAt(rooms[at].grid, hero.x + hero.facing * far, y)) return far
  }
  return REACH
}

export const dragonsLeftovers: Find = {
  name: "The Dragon's Leftovers",
  line: "Wrapped in a napkin that says “not for the cat”.",
  does: `After a honey cake, your next ${BREATHS} swings breathe fire far ahead. It waits until there are foes.`,
  on: {
    cake(run) {
      const breaths = tallyOf(run, "dragonsLeftovers") + BREATHS
      setTally(run, "dragonsLeftovers", Math.min(MOST_BREATHS, breaths))
    },
    swing(run) {
      const breaths = tallyOf(run, "dragonsLeftovers")
      if (breaths === 0 || run.rooms[run.at].foes.length === 0) return
      // One breath at a time, however quick the swings are.
      const { things } = run.finds
      if (things.some(({ find }) => find === "dragonsLeftovers")) return
      setTally(run, "dragonsLeftovers", breaths - 1)
      putThing(run, {
        find: "dragonsLeftovers",
        ...heroMiddle(run),
        lasts: windupOf(run) + FLAME_STEPS,
      })
    },
  },
  move(run, flame) {
    if (flame.age > windupOf(run)) return
    // It comes with the blow, and until then only smolders. That can be held back.
    const { move, moveSteps } = run.hero
    if (move === "swing" && moveSteps < windupOf(run)) {
      flame.age = Math.min(flame.age, windupOf(run) - 1)
    }
    const { x, y } = heroMiddle(run)
    flame.x = x
    flame.y = y
    if (flame.age < windupOf(run)) return
    flame.facing = run.hero.facing
    flame.reach = openAhead(run)
    const end = x + flame.facing * flame.reach
    const box = {
      left: Math.min(x, end),
      right: Math.max(x, end),
      top: y - HIGH / 2,
      bottom: y + HIGH / 2,
    }
    for (const foe of run.rooms[run.at].foes) {
      if (boxesOf(foe).some((other) => overlaps(box, other))) {
        hit(run, foe, mightOf(run) * FLAME, x)
      }
    }
  },
  count: (run) => tallyOf(run, "dragonsLeftovers"),
}
