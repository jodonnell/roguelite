import { Container, Graphics } from "pixi.js"
import { comeApart, partings } from "@/src/draw/foes/comeApart"
import { foeGlasses } from "@/src/draw/foes/index"
import type { FoeName } from "@/src/sim/foes"
import { kindOf } from "@/src/sim/stepFoes"
import { CELL, type Grid } from "@/src/sim/grid"

const FLOOR = 12
const ENDLESS = 600
/** One wide room, whose floor is under row 12. */
const grid: Grid = Array.from({ length: FLOOR + 2 }, (_, row) =>
  Array.from({ length: 24 }, () => (row < FLOOR ? "empty" : "solid")),
)

const names = Object.keys(partings) as FoeName[]

const fall = (kind: FoeName) => {
  const view = new Container()
  view.position.set(12 * CELL, FLOOR * CELL)
  const parts = Object.keys(foeGlasses[kind].parts).map((name, i) => {
    const part = new Graphics().rect(-20, -10, 40, 20).fill("#fff")
    part.position.set((i - 4) * 8, -20 - i * 6)
    view.addChild(part)
    return { name, view: part }
  })
  const how = { kind, direction: 1, height: 80 }
  return { view, parts, remains: comeApart(view, parts, how) }
}

describe("how foes come apart", () => {
  it.each(names)("tells only of parts that the %s has", (kind) => {
    const { but = {} } = partings[kind]
    const has = Object.keys(foeGlasses[kind].parts)
    const told = Object.values(but).flat()
    expect(told.filter((name) => !has.includes(name))).toEqual([])
  })

  it.each(names)("leaves nothing of the %s in the end", (kind) => {
    const { remains, parts } = fall(kind)
    let steps = 0
    while (remains.step(grid) && steps < ENDLESS) steps += 1
    expect(steps).toBeLessThan(ENDLESS)
    expect(parts.some(({ view }) => view.visible)).toBe(false)
  })

  it.each(names.filter((kind) => !kindOf(kind).isBoss))(
    "has nothing of the %s lie about for a second",
    (kind) => {
      const { remains } = fall(kind)
      let steps = 0
      while (remains.step(grid)) steps += 1
      expect(steps).toBeLessThan(60)
    },
  )

  it.each(names)("lets nothing of the %s sink through the floor", (kind) => {
    const { remains, parts } = fall(kind)
    let lowest = -Infinity
    while (remains.step(grid)) {
      for (const { view } of parts) lowest = Math.max(lowest, view.y)
    }
    expect(lowest).toBeLessThanOrEqual(0)
  })
})
