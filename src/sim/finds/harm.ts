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
import { lossOf } from "@/src/sim/help"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { boxesOf, natureOf } from "@/src/sim/stepFoes"
import { weapons } from "@/src/sim/weapons"
import { wield } from "@/src/sim/weapons/wield"
import type { Thing } from "./find"
import type { FindName } from "./index"
import { gainOf } from "./themes"

/*
 * What finds have in common: how they hurt foes, count, and put things down.
 */

/** What a plain blow takes from a foe. */
const PLAIN_DAMAGE = 10

/**
 * What a find takes that is as strong as a plain blow. It is the same for all
 * heroes and weapons, as a slow one would gain too much by it, and grows with
 * their upgrades. However weak a family begins, it isn't less: what is found is to
 * be felt at once.
 */
export const mightOf = ({ heir, stats, weapon }: Run): number => {
  const hero = heroes[heir.hero]
  const { damage } = weapon ? wield(hero, weapons[weapon]) : hero.stats
  return PLAIN_DAMAGE * Math.max(1, stats.damage / damage)
}

/** The same for whoever helps the hero, as they spur each other on. */
export const helpOf = (run: Run): number =>
  mightOf(run) * (1 + gainOf(run, "helpers"))

export type Place = Readonly<{ x: number; y: number }>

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

export const heroMiddle = ({ hero }: Run): Place => ({
  x: hero.x,
  y: hero.y - hero.height / 2,
})

/** As strong as a blow: it throws the foe away from where it came from. */
export const hit = (run: Run, foe: Foe, damage: number, fromX: number) => {
  const way: Direction = foe.x < fromX ? -1 : 1
  hurtFoe(run, foe, damage, way, { kind: "find" })
}

/**
 * Takes health and nothing else, for what goes on and on: a foe that was thrown
 * or stopped by it could never strike again.
 */
export const nip = (
  run: Run,
  foe: Foe,
  damage: number,
  fromX: number,
  /** No guard stops it. */
  { isSure = false } = {},
) => {
  if (foe.safeSteps > 0) return
  const way: Direction = foe.x < fromX ? -1 : 1
  if (!isSure && natureOf(foe).guards?.(foe, run, way)) return
  const loss = lossOf(run, damage)
  if (foe.isWarded || foe.health <= loss) {
    hurtFoe(run, foe, damage, way, { kind: "find" })
    return
  }
  foe.health -= loss
  foe.isNicked = true
  const { x, y } = middleOf(foe)
  run.events.push({ type: "nip", x, y, foe: foe.id, damage })
}

export const hasFind = ({ finds }: Run, find: FindName): boolean =>
  finds.has.includes(find)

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

type NewThing = Place &
  Pick<Thing, "find" | "lasts"> &
  Partial<Omit<Thing, "wasX" | "wasY" | "age" | "struck" | "since">>

export const putThing = (run: Run, thing: NewThing) => {
  run.finds.things.push({
    reach: 0,
    facing: run.hero.facing,
    foe: null,
    kind: null,
    damage: 0,
    ...thing,
    wasX: thing.x,
    wasY: thing.y,
    age: 0,
    struck: [],
    since: null,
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
export const tell = (
  run: Run,
  find: FindName,
  { x, y }: Place,
  reach = 60,
  /** The health that it gives. */
  value = 0,
) => run.events.push({ type: "find", find, x, y, reach, value })
