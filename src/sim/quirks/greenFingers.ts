import { boxOf, overlaps } from "@/src/sim/body"
import { CELL, cellAt, type Grid, isThin } from "@/src/sim/grid"
import type { Quirk } from "./quirk"

/** It grows where a foe fell, until the heir picks it. */
export type Flower = { x: number; y: number; room: number; age: number }

/** From then on it does some good. */
export const RIPE_STEPS = 70
const SIZE = 60
/** The part of all health that one gives. */
const HEALS = 0.05

/** The floor under a place, or null if nothing grows there. */
const floorUnder = (grid: Grid, x: number, y: number): number | null => {
  const column = Math.floor(x / CELL)
  for (
    let row = Math.max(0, Math.floor(y / CELL));
    row < grid.length;
    row += 1
  ) {
    const cell = cellAt(grid, column, row)
    if (cell === "spikes") return null
    if (cell === "solid" || isThin(cell)) return row * CELL
  }
  return null
}

export const greenFingers: Quirk = {
  name: "Green Fingers",
  blurb: "Flowers grow where foes fall, and do it good. Too kind to hit hard.",
  change(stats) {
    stats.damage *= 0.9
  },
  step({ odd, at, hero, stats, events }) {
    const flowers = (odd.flowers ??= [])
    for (const flower of flowers) flower.age += 1
    if (hero.health >= stats.health) return
    const picked = flowers.find(({ x, y, room, age }) => {
      if (room !== at || age < RIPE_STEPS) return false
      const box = {
        left: x - SIZE / 2,
        right: x + SIZE / 2,
        top: y - SIZE,
        bottom: y,
      }
      return overlaps(box, boxOf(hero))
    })
    if (!picked) return
    const value = Math.max(1, Math.round(stats.health * HEALS))
    hero.health = Math.min(stats.health, hero.health + value)
    odd.flowers = flowers.filter((other) => other !== picked)
    events.push({ type: "picked", x: picked.x, y: picked.y, value })
  },
  react({ odd, events, rooms, at }) {
    for (const { type, x, y } of events) {
      if (type !== "foeFell") continue
      const floor = floorUnder(rooms[at].grid, x, y)
      if (floor === null) continue
      odd.flowers?.push({ x, y: floor, room: at, age: 0 })
      events.push({ type: "sprout", x, y: floor })
    }
  },
}
