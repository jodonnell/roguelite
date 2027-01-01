import { fieldWith } from "@/test/sim/finds/field"
import {
  type Item,
  type PieceName,
  pieceNames,
  pieceOf,
  setOf,
  type SetName,
  type Worn,
} from "@/src/sim/gear"
import { freshStats } from "@/src/sim/ringers"
import type { Run } from "@/src/sim/state"

/** So many pieces of a set, all of one tier. */
export const someOf = (set: SetName, count: number, tier = 0): Worn => {
  const names = pieceNames.filter((name) => setOf(name) === set)
  const entries = names
    .slice(0, count)
    .map((piece): [string, Item] => [pieceOf(piece).slot, { piece, tier }])
  return Object.fromEntries(entries)
}

/**
 * A hero in a wide, empty room, who wears so many pieces of a set. These change
 * no stats, and all blows are the same, so that a test sees only what the set does
 * by itself.
 */
export const inField = (set: SetName, count: number): Run => {
  const run = fieldWith([], { ownAttack: null })
  run.gear.worn = someOf(set, count)
  run.gear.lying = []
  return run
}

export const lie = (run: Run, piece: PieceName, tier = 0, away = 0) => {
  const { x, y } = run.hero
  run.gear.lying.push({
    room: run.at,
    x: x + away,
    y,
    item: { piece, tier },
    age: 1000,
  })
}

/** Has a hero set out again in this, as well as before. */
export const putOn = (run: Run, worn: Worn) => {
  const part = run.hero.health / run.stats.health
  run.gear.worn = worn
  run.stats = freshStats(run)
  run.hero.health = Math.round(part * run.stats.health)
}
