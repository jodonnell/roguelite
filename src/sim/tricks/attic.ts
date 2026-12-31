import { CELL, cellAt, type Grid } from "@/src/sim/grid"
import { offerSpell } from "@/src/sim/lecterns"
import { offerWeapon, placesIn, thingsIn } from "@/src/sim/stands"
import type { Run } from "@/src/sim/state"

/** Nothing is put right where the hero comes in. */
const FROM_HERO = 3 * CELL
/** What is written over a thing is clear of what is written over the next. */
const APART = 5 * CELL
/** A lectern stands by the hero, and needs so much room around it. */
const FROM_SPELL = 10 * CELL

/** Whether one can walk there: nothing is in the way, and there is a floor. */
const canWalk = (grid: Grid, y: number, from: number, to: number) => {
  const [left, right] = [from, to]
    .sort((a, b) => a - b)
    .map((x) => Math.floor(x / CELL))
  const row = Math.round(y / CELL)
  for (let column = left; column <= right; column += 1) {
    if (cellAt(grid, column, row - 1) !== "empty") return false
    if (cellAt(grid, column, row) === "empty") return false
  }
  return true
}

type Place = Readonly<{ x: number; y: number }>
const farFrom = (a: Place, b: Place) => Math.hypot(a.x - b.x, a.y - b.y)

/** A place for something that waits where a run begins. */
export const openPlace = (run: Run, at: number) => placeIn(run, at)

/** The nearest free place: best on the floor of the hero, with room for a spell. */
const placeIn = (run: Run, at: number): Place => {
  const { hero, stats } = run
  const room = run.rooms[at]
  const rankOf = (place: Place, away: number) => {
    const { x, y } = hero
    const isBeside = place.y === y && canWalk(room.grid, y, x, place.x)
    if (!isBeside) return 2
    return stats.atticSpell && away < FROM_SPELL ? 1 : 0
  }
  const [first] = placesIn(room, thingsIn(run, at))
    .map((place) => ({ ...place, away: farFrom(place, hero) }))
    .filter(
      ({ away, ...place }) =>
        away >= FROM_HERO &&
        room.stands.every((other) => farFrom(other, place) > APART),
    )
    .map((place) => ({ ...place, rank: rankOf(place, place.away) }))
    .sort((a, b) => a.rank - b.rank || a.away - b.away)
  return first ?? hero
}

/** What the family has put out from the attic, where a run begins. */
export const openAttic = (run: Run) => {
  const { stats, castle, hero } = run
  const at = castle.start
  // It is seen as one comes in, and nobody has to be told.
  const events = [...run.events]
  for (let i = 0; i < stats.atticWeapons; i += 1) {
    offerWeapon(run, at, placeIn(run, at))
  }
  if (stats.atticSpell) offerSpell(run, at, hero)
  run.events = events
}
