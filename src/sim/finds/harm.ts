import type { Direction } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { heroes } from "@/src/sim/heroes"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Thing } from "./find"

/*
 * What finds have in common: how they hurt foes, count, and put things down.
 */

/** What a plain blow takes from a foe. */
const PLAIN_DAMAGE = 10

/**
 * What a find takes that is as strong as a plain blow. It is the same for all
 * heroes, as a slow one would gain too much by it, and grows with their upgrades.
 */
export const mightOf = ({ heir, stats }: Run): number =>
  (PLAIN_DAMAGE * stats.damage) / heroes[heir.hero].stats.damage

type Place = Readonly<{ x: number; y: number }>

const middleOf = ({ x, y, height }: Foe): Place => ({ x, y: y - height / 2 })

/** How far a foe's edge is from a place: 0 if the place is in it. */
const farFrom = ({ x, y }: Place, foe: Foe): number => {
  const aside = Math.max(0, Math.abs(foe.x - x) - foe.width / 2)
  const along = Math.max(0, Math.abs(middleOf(foe).y - y) - foe.height / 2)
  return Math.hypot(aside, along)
}

/** The foes that are within reach of a place, the nearest first. */
export const foesNear = (run: Run, at: Place, reach: number): Foe[] =>
  run.rooms[run.at].foes
    .filter((foe) => farFrom(at, foe) <= reach)
    .sort((a, b) => farFrom(at, a) - farFrom(at, b))

export const heroMiddle = ({ hero }: Run): Place => ({
  x: hero.x,
  y: hero.y - hero.height / 2,
})

/**
 * Takes health and nothing else, for what goes on and on: a foe that was thrown
 * or stopped by it could never strike again.
 */
export const nip = (run: Run, foe: Foe, damage: number, fromX: number) => {
  if (foe.safeSteps > 0) return
  const way: Direction = foe.x < fromX ? -1 : 1
  if (kindOf(foe.kind).guards?.(foe, run, way)) return
  if (foe.isWarded || foe.health <= damage) {
    hurtFoe(run, foe, damage, way)
    return
  }
  foe.health -= damage
  const { x, y } = middleOf(foe)
  run.events.push({ type: "nip", x, y, foe: foe.id, damage })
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
