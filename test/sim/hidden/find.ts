import type { HiddenName } from "@/src/sim/hidden/names"
import { HIDDEN_NAMES } from "@/src/sim/hidden/names"
import type { HiddenWay } from "@/src/sim/hidden/hidden"
import { createLore, type Lore } from "@/src/sim/hidden/lore"
import type { Piece } from "@/src/sim/furniture/piece"
import type { FurnitureName } from "@/src/sim/furniture"
import type { Ringer } from "@/src/sim/ringers"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { newRun, playUntil } from "../play"
import { goTo } from "../secrets/hide"

type Of = Readonly<{
  lore?: Partial<Lore>
  ringer?: Ringer
  stats?: Partial<Stats>
  from?: number
}>

/** What a family knows that has been in every hidden room but these. */
const allBut = (...names: readonly HiddenName[]): Lore => ({
  ...createLore(),
  seen: HIDDEN_NAMES.filter((name) => !names.includes(name)),
})

/** A castle that has this hidden room, and the way into it. */
export const castleWith = (
  kind: HiddenName,
  { lore = {}, ringer, stats, from = 1 }: Of = {},
) => {
  for (let seed = from; seed < from + 200; seed += 1) {
    const known = { ...allBut(kind), ...lore }
    const run = newRun({ seed, lore: known, ringer, stats })
    const way = run.hidden.ways.find((one) => one.kind === kind)
    if (way) return { run, way }
  }
  throw new Error(`No castle has a ${kind}`)
}

export const wayPiece = (run: Run, { room, piece }: HiddenWay): Piece => {
  const found = run.rooms[room].pieces.find(({ id }) => id === piece)
  if (!found) throw new Error("The way in isn't there")
  return found
}

/** Puts the hero into a hidden room, as if it had just found the way. */
export const inside = (kind: HiddenName, of: Of = {}) => {
  const { run, way } = castleWith(kind, of)
  goTo(run, way.room)
  run.hidden.going = {
    way: run.hidden.ways.indexOf(way),
    steps: 0,
    x: run.hero.x,
    y: run.hero.y,
  }
  playUntil(run, ({ at }) => at === way.to)
  return { run, way }
}

export const thing = (run: Run, kind: FurnitureName, which = 0): Piece => {
  const found = run.rooms[run.at].pieces.filter((one) => one.kind === kind)
  if (!found[which]) throw new Error(`There is no ${kind} here`)
  return found[which]
}
