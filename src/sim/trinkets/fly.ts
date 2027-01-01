import {
  boxOf,
  createBody,
  type Direction,
  holdStill,
  overlaps,
} from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, cellAt, isStoneAt, isThin } from "@/src/sim/grid"
import { hitProp } from "@/src/sim/hits"
import { ownStats } from "@/src/sim/ringers"
import { hurtFoe } from "@/src/sim/hurt"
import { boxOfProp } from "@/src/sim/props"
import { takeDown } from "@/src/sim/record"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import { sayBack } from "./ownWord"
import { type TrinketName, trinkets } from "./index"
import { interrupt } from "./startle"
import type { Lying, Things, Thrown, Trinket } from "./trinket"

/** It sets out this far from the middle of the hero, on its way. */
const HAND = 44

/** With knives of this much damage, loot hits as hard as each trinket says. */
const KNIVES = 1.34
/** What was taken out of a blow goes back with all of it. */
const HOT = 3
const forceOf = (run: Run, { isHot }: Thrown) =>
  (ownStats(run).damage / KNIVES) * (isHot ? HOT : 1)

export const throwTrinket = (
  run: Run,
  things: Things,
  trinket: TrinketName,
  { throws, isHot }: Pick<Thrown, "throws" | "isHot">,
  aim: Readonly<{ x: number; y: number }>,
) => {
  const { hero } = run
  const { speed, size, up = 0 }: Trinket = trinkets[trinket]
  const x = hero.x + aim.x * HAND
  const y = hero.y - hero.height / 2 + size / 2 + aim.y * HAND
  things.thrown.push({
    ...createBody(x, y, size, size),
    vx: aim.x * speed,
    vy: aim.y === 0 ? -up : aim.y * speed,
    trinket,
    throws,
    isHot,
    age: 0,
    bounces: 0,
    struck: null,
    broken: [],
  })
}

const isInWall = (run: Run, { x, y, height }: Thrown) => {
  return isStoneAt(run.rooms[run.at].grid, x, y - height / 2)
}

/** Whether it is in the cell of a platform now, on its way up through it. */
const isOverEdge = (run: Run, { x, y, height }: Thrown) => {
  const { grid } = run.rooms[run.at]
  const row = Math.floor((y - height / 2) / CELL)
  return isThin(cellAt(grid, Math.floor(x / CELL), row))
}

/** Doors are open to it, and it doesn't come back through them. */
const isGone = (run: Run, { x, y }: Thrown) => {
  const { grid } = run.rooms[run.at]
  return (
    x < 0 || x > grid[0].length * CELL || y < 0 || y > (grid.length + 1) * CELL
  )
}

/** Breaks the jars that are in its way, and flies on. */
const knockOver = (run: Run, one: Thrown) => {
  const box = boxOf(one)
  for (const prop of run.rooms[run.at].props) {
    const isMet = overlaps(box, boxOfProp(prop))
    if (!isMet || one.broken.includes(prop.id)) continue
    one.broken.push(prop.id)
    hitProp(run, prop)
  }
}

/** Is told of each foe that something thrown has hit, and which way that flew. */
type Struck = (foe: Foe, way: Direction, isHot: boolean) => void

/** Tells whether it is still on its way. */
const fly = (
  run: Run,
  things: Things,
  one: Thrown,
  struck: Struck,
): boolean => {
  const { gravity, damage, lasts, hooksEdges, meets }: Trinket =
    trinkets[one.trinket]
  holdStill(one)
  one.age += 1
  one.vy += gravity
  one.x += one.vx
  one.y += one.vy
  if (isGone(run, one)) return false
  knockOver(run, one)
  const foe = run.rooms[run.at].foes.find(
    (other) =>
      other.id !== one.struck &&
      other.safeSteps === 0 &&
      boxesOf(other).some((box) => overlaps(box, boxOf(one))),
  )
  if (foe) {
    one.struck = foe.id
    const way: Direction = one.vx < 0 ? -1 : 1
    const { isHot } = one
    const force = damage * forceOf(run, one)
    if (isHot) {
      sayBack(run, foe, one.x - way)
      interrupt(run, foe)
    }
    hurtFoe(run, foe, force, way, { kind: "knack" })
    takeDown(run, boxOf(one), () => force)
    one.isHot = false
    struck(foe, way, isHot)
    return meets(run, things, one, { foe })
  }
  if (isInWall(run, one)) return meets(run, things, one, "wall")
  if (hooksEdges && one.vy < 0 && isOverEdge(run, one)) {
    return meets(run, things, one, "edge")
  }
  return one.age < lasts || meets(run, things, one, "nothing")
}

const lie = (run: Run, things: Things, one: Lying): boolean => {
  const { lies }: Trinket = trinkets[one.trinket]
  one.age += 1
  return !!lies && one.age < lies.steps && lies.step(run, things, one)
}

/** One step of all that the magpie has thrown. */
export const stepThings = (run: Run, things: Things, struck: Struck) => {
  things.thrown = things.thrown.filter((one) => fly(run, things, one, struck))
  const over = things.lying.filter((one) => !lie(run, things, one))
  things.lying = things.lying.filter((one) => !over.includes(one))
}
