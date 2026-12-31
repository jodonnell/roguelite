import { isWon } from "@/src/sim/room"
import type { Direction } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import {
  CELL,
  cellAt,
  type Grid,
  isSlope,
  roofIn,
  SLOPES,
} from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { boxesOf, kindOf } from "@/src/sim/stepFoes"
import { weapons } from "@/src/sim/weapons"
import { wield } from "@/src/sim/weapons/wield"
import type { Thing } from "./find"
import type { FindName } from "./index"

/*
 * What finds have in common: how they hurt foes, count, and put things down.
 */

/** What a plain blow takes from a foe. */
const PLAIN_DAMAGE = 10

/**
 * What a find takes that is as strong as a plain blow. It is the same for all
 * heroes and weapons, as a slow one would gain too much by it, and grows with
 * their upgrades.
 */
export const mightOf = ({ heir, stats, weapon }: Run): number => {
  const hero = heroes[heir.hero]
  const { damage } = weapon ? wield(hero, weapons[weapon]) : hero.stats
  return (PLAIN_DAMAGE * stats.damage) / damage
}

type Place = Readonly<{ x: number; y: number }>

const middleOf = ({ x, y, height }: Foe): Place => ({ x, y: y - height / 2 })

/** How far a foe's edge is from a place: 0 if the place is in it. */
const farFrom = ({ x, y }: Place, foe: Foe): number =>
  Math.min(
    ...boxesOf(foe).map(({ left, right, top, bottom }) =>
      Math.hypot(
        Math.max(0, left - x, x - right),
        Math.max(0, top - y, y - bottom),
      ),
    ),
  )

/** The foes that are within reach of a place, the nearest first. */
export const foesNear = (run: Run, at: Place, reach: number): Foe[] =>
  run.rooms[run.at].foes
    .filter((foe) => farFrom(at, foe) <= reach)
    .sort((a, b) => farFrom(at, a) - farFrom(at, b))

export const foeOf = (run: Run, id: number | null): Foe | undefined =>
  run.rooms[run.at].foes.find((foe) => foe.id === id)

const softnessOf = (foe: Foe): number => kindOf(foe.kind).softness?.(foe) ?? 1

export const heroMiddle = ({ hero }: Run): Place => ({
  x: hero.x,
  y: hero.y - hero.height / 2,
})

/**
 * How hard a blow was that took so much. A boss that is worn out loses more by it,
 * and would lose more once again by what a find makes of it.
 */
export const forceOf = (run: Run, id: number, damage: number): number => {
  const foe = foeOf(run, id)
  return foe ? damage / softnessOf(foe) : damage
}

/** As strong as a blow: it throws the foe away from where it came from. */
export const hit = (run: Run, foe: Foe, damage: number, fromX: number) => {
  const way: Direction = foe.x < fromX ? -1 : 1
  hurtFoe(run, foe, damage, way, { kind: "find" })
}

/**
 * Takes health and nothing else, for what goes on and on: a foe that was thrown
 * or stopped by it could never strike again.
 */
export const nip = (run: Run, foe: Foe, damage: number, fromX: number) => {
  if (foe.safeSteps > 0) return
  const way: Direction = foe.x < fromX ? -1 : 1
  if (kindOf(foe.kind).guards?.(foe, run, way)) return
  const loss = damage * softnessOf(foe)
  if (foe.isWarded || foe.health <= loss) {
    hurtFoe(run, foe, damage, way, { kind: "find" })
    return
  }
  foe.health -= loss
  const { x, y } = middleOf(foe)
  run.events.push({ type: "nip", x, y, foe: foe.id, damage: loss })
}

/** Whether the foe that has just fallen was the last one of its room. */
export const hasJustWon = ({ rooms, at, ending }: Run): boolean =>
  isWon(rooms[at]) && !ending

export const tallyOf = ({ finds }: Run, find: FindName): number =>
  finds.tallies[find] ?? 0

export const setTally = ({ finds }: Run, find: FindName, tally: number) => {
  finds.tallies[find] = tally
}

/**
 * Some weapons hit many times a second, and some heroes bounce as often. What acts
 * with every hit rests in between, so that it neither costs nor does too much.
 */
export const isRested = ({ finds, step }: Run, find: FindName): boolean =>
  step >= (finds.restsUntil[find] ?? 0)

export const rest = ({ finds, step }: Run, find: FindName, steps: number) => {
  finds.restsUntil[find] = step + steps
}

/** Puts harm aside, and tells how much that is by now. */
export const save = ({ finds }: Run, find: FindName, harm: number): number => {
  const all = (finds.saved[find] ?? 0) + harm
  finds.saved[find] = all
  return all
}

type NewThing = Place &
  Pick<Thing, "find" | "lasts"> &
  Partial<Omit<Thing, "wasX" | "wasY" | "age" | "struck">>

export const putThing = (run: Run, thing: NewThing) => {
  run.finds.things.push({
    reach: 0,
    facing: run.hero.facing,
    foe: null,
    damage: 0,
    ...thing,
    wasX: thing.x,
    wasY: thing.y,
    age: 0,
    struck: [],
  })
}

/** The floor under a place, or null if there is none to put something on. */
export const floorUnder = (grid: Grid, x: number, y: number): number | null => {
  const column = Math.floor(x / CELL)
  for (let row = Math.floor(y / CELL); row < grid.length; row += 1) {
    const cell = cellAt(grid, column, row)
    if (cell === "spikes") return null
    if (roofIn(cell)) continue
    if (isSlope(cell)) {
      const [left, right] = SLOPES[cell]
      return row * CELL + left + (right - left) * (x / CELL - column)
    }
    if (cell !== "empty") return row * CELL
  }
  return null
}

/** Shows that a find does something here, as far as this. */
export const tell = (run: Run, find: FindName, { x, y }: Place, reach = 60) =>
  run.events.push({ type: "find", find, x, y, reach })
