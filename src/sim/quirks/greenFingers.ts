import { boxOf, overlaps } from "@/src/sim/body"
import { floorUnder } from "@/src/sim/finds/harm"
import type { Quirk } from "./quirk"

/** It grows where a foe fell, until the heir picks it. */
export type Flower = { x: number; y: number; room: number; age: number }

/** From then on it does some good. */
export const RIPE_STEPS = 70
const SIZE = 60
/** The part of all health that one gives. */
const HEALS = 0.05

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
    for (const event of events) {
      if (event.type !== "foeFell" || event.rank === "copy") continue
      const { x, y } = event
      const floor = floorUnder(rooms[at].grid, x, y)
      if (floor === null) continue
      odd.flowers?.push({ x, y: floor, room: at, age: 0 })
      events.push({ type: "sprout", x, y: floor })
    }
  },
}
