import { CELL, isStoneAt } from "@/src/sim/grid"
import { spillCake } from "@/src/sim/loot"
import type { GiftKind } from "./gift"
import { tellOf } from "./give"

/** It comes when so little is left, throws after a moment, and is off again. */
const COMES_AT = 0.4
const THROWS_AT = 34
const STAYS = 110
const ASIDE = 130
const THROWN_FROM = 70

/** One that was let go pays it back when that is needed most. */
export const owes: GiftKind = {
  title: "Somebody Owes You One",
  does: "They forget everything. But not this.",
  counts: { here: 0 },
  step(run, gift) {
    const { hero, stats, rooms, at } = run
    const { counts } = gift
    const { foes, grid } = rooms[at]
    if (counts.here > 0) {
      counts.here += 1
      if (counts.here === THROWS_AT) {
        spillCake(run, gift.x, gift.y - THROWN_FROM)
        tellOf(run, gift, "is even", { x: gift.x, y: gift.y })
      }
      if (
        counts.here > STAYS ||
        run.events.some(({ type }) => type === "room")
      ) {
        gift.isOver = true
      }
      return
    }
    const isNeeded = foes.length > 0 && hero.health <= stats.health * COMES_AT
    if (!isNeeded || !hero.isGrounded) return
    // Behind the hero, if there is anything to stand on.
    const x = [-ASIDE, ASIDE, 0]
      .map((aside) => hero.x + aside * hero.facing)
      .find(
        (place) =>
          !isStoneAt(grid, place, hero.y - CELL / 2) &&
          isStoneAt(grid, place, hero.y + CELL / 2),
      )
    if (x === undefined) return
    Object.assign(gift, { x, y: hero.y, wasX: x, wasY: hero.y })
    counts.here = 1
    tellOf(run, gift, "is there", { x, y: hero.y })
  },
}
