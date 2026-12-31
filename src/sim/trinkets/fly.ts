import { boxOf, createBody, holdStill, overlaps } from "@/src/sim/body"
import { CELL, cellAt, isThin, ROOM_COLUMNS, ROOM_ROWS } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { type TrinketName, trinkets } from "./index"
import type { Lying, Things, Thrown, Trinket } from "./trinket"

/** It sets out this far from the middle of the hero, on its way. */
const HAND = 44

export const throwTrinket = (
  run: Run,
  things: Things,
  trinket: TrinketName,
  throws: number,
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
    age: 0,
    bounces: 0,
    struck: null,
  })
}

const isInWall = (run: Run, { x, y, height }: Thrown) => {
  const { grid } = run.rooms[run.at]
  const row = Math.floor((y - height / 2) / CELL)
  return cellAt(grid, Math.floor(x / CELL), row) === "solid"
}

/** Whether it is in the cell of a platform now, on its way up through it. */
const isOverEdge = (run: Run, { x, y, height }: Thrown) => {
  const { grid } = run.rooms[run.at]
  const row = Math.floor((y - height / 2) / CELL)
  return isThin(cellAt(grid, Math.floor(x / CELL), row))
}

/** Doors are open to it, and it doesn't come back through them. */
const isGone = ({ x, y }: Thrown) =>
  x < 0 || x > ROOM_COLUMNS * CELL || y < 0 || y > (ROOM_ROWS + 1) * CELL

/** Tells whether it is still on its way. */
const fly = (run: Run, things: Things, one: Thrown): boolean => {
  const { gravity, damage, lasts, hooksEdges, meets }: Trinket =
    trinkets[one.trinket]
  holdStill(one)
  one.age += 1
  one.vy += gravity
  one.x += one.vx
  one.y += one.vy
  if (isGone(one)) return false
  const foe = run.rooms[run.at].foes.find(
    ({ id, safeSteps, ...body }) =>
      id !== one.struck && safeSteps === 0 && overlaps(boxOf(body), boxOf(one)),
  )
  if (foe) {
    one.struck = foe.id
    hurtFoe(run, foe, damage, one.vx < 0 ? -1 : 1, "knack")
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
export const stepThings = (run: Run, things: Things) => {
  things.thrown = things.thrown.filter((one) => fly(run, things, one))
  const over = things.lying.filter((one) => !lie(run, things, one))
  things.lying = things.lying.filter((one) => !over.includes(one))
}
