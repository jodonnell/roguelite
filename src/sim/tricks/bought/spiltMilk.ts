import { CELL } from "@/src/sim/grid"
import { floorUnder } from "@/src/sim/finds/harm"
import { daze } from "@/src/sim/pairs/pair"
import { isHeavy, show } from "@/src/sim/tricks/around"
import { feed } from "@/src/sim/tricks/honey"
import { at, memoryOf, type Trick } from "./trick"

const PARTS = [0.33, 0.45, 0.45]
const LASTS = [170, 230, 230]
/** It has to come down before it can be licked up. */
const FALLS_STEPS = 26
/** How far to each side the puddle is. */
export const PUDDLE_ASIDE = 62
/** It lies a little behind where the hero was hit, so that one has to go for it. */
const APART = 2 * CELL
const SLIP_STEPS = 70

export const milkOf = memoryOf("spiltMilk", () => ({
  puddle: null as null | {
    x: number
    y: number
    /** From where it was spilt. */
    from: { x: number; y: number }
    health: number
    age: number
    lasts: number
    slipped: number[]
  },
}))

export const spiltMilk: Trick = {
  hurt(run, lost, level) {
    const health = Math.round(lost * at(level, PARTS))
    const { hero, rooms } = run
    if (health < 1 || hero.health === 0) return
    const { grid } = rooms[run.at]
    const middle = hero.y - hero.height / 2
    // The hero is thrown one way, and the milk the other.
    const way = hero.vx > 0 ? -1 : 1
    const place = [way * APART, way * CELL, 0]
      .map((far) => ({
        x: hero.x + far,
        y: floorUnder(grid, hero.x + far, middle),
      }))
      .find(({ y }) => y !== null && Math.abs(y - hero.y) < 6 * CELL)
    if (!place || place.y === null) return
    const from = { x: hero.x, y: middle }
    const lasts = at(level, LASTS)
    // What is still there from the last time is lost.
    milkOf(run).puddle = {
      x: place.x,
      y: place.y,
      from,
      health,
      age: 0,
      lasts,
      slipped: [],
    }
    show(run, "spiltMilk", "spills", from, 0, { x: place.x, y: place.y })
  },
  step(run, level) {
    const memory = milkOf(run)
    const { puddle } = memory
    if (!puddle) return
    puddle.age += 1
    const { hero } = run
    if (puddle.age > puddle.lasts) memory.puddle = null
    if (run.events.some(({ type }) => type === "room")) memory.puddle = null
    if (puddle.age < FALLS_STEPS) return
    const isIn = (one: { x: number; y: number }) =>
      Math.abs(one.x - puddle.x) < PUDDLE_ASIDE &&
      Math.abs(one.y - puddle.y) < CELL
    if (isIn(hero)) {
      feed(run, puddle.health)
      show(run, "spiltMilk", "drunk", puddle, puddle.health)
      memory.puddle = null
      return
    }
    if (level < 3) return
    for (const foe of run.rooms[run.at].foes) {
      if (!isIn(foe) || isHeavy(foe) || puddle.slipped.includes(foe.id))
        continue
      puddle.slipped.push(foe.id)
      daze(foe, SLIP_STEPS)
      show(run, "spiltMilk", "slips", foe, foe.width)
    }
  },
}
