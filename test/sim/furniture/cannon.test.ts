import { describe, expect, it } from "vitest"
import { NOWHERE } from "@/src/sim/furniture/piece"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const FLOOR = 15 * CELL
const SHOT = 1
/** One at each side, and a yard between them. */
const towers = (yard = ".".repeat(20)) => {
  const run = roomWith("cannon", { 14: `1..${yard}..1` }, 16)
  Object.assign(run.hero, { x: 1.6 * CELL, y: FLOOR, isGrounded: true })
  return run
}
const [LEFT, RIGHT] = [0, 1]
const isLoaded = (run: Run) => pieceOf(run, LEFT).state === ""

describe("the cannon", () => {
  it("lets its fuse burn first, and then shoots", () => {
    const run = towers()
    strikeAt(run)
    play(run, {}, 10)
    expect(ledgeOf(run, SHOT)).toEqual(NOWHERE)
    playUntil(run, () => ledgeOf(run, SHOT) !== NOWHERE)
    const { left, y } = ledgeOf(run, SHOT)
    play(run, {}, 8)
    expect(ledgeOf(run, SHOT).left).toBeGreaterThan(left)
    expect(ledgeOf(run, SHOT).y).toBeLessThan(y)
  })

  it("never misses: it hits the foe that is nearest to it", () => {
    const run = towers("....s..........s....")
    const { foes } = run.rooms[run.at]
    for (const foe of foes) foe.health = 500
    const [near, far] = foes
    strikeAt(run)
    run.hero.safeSteps = 300
    playUntil(run, () => near.health < 500, {}, 300)
    expect(far.health).toBe(500)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("shoots the hero over to the other one, if it stands on it", () => {
    const run = towers()
    setOn(run)
    strikeAt(run)
    const highest = { y: FLOOR }
    playUntil(
      run,
      ({ hero }) => {
        highest.y = Math.min(highest.y, hero.y)
        return hero.x > pieceOf(run, RIGHT).homeX
      },
      {},
      400,
    )
    expect(highest.y).toBeLessThan(FLOOR - 4 * CELL)
    playUntil(run, ({ hero }) => hero.isGrounded && hero.y === FLOOR)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("lets the hero jump off on the way", () => {
    const run = towers()
    setOn(run)
    strikeAt(run)
    playUntil(run, () => ledgeOf(run, SHOT) !== NOWHERE)
    play(run, {}, 25)
    play(run, { jump: true }, 1)
    playUntil(run, ({ hero }) => hero.isGrounded && hero.y === FLOOR)
    expect(run.hero.x).toBeLessThan(pieceOf(run, RIGHT).homeX - 3 * CELL)
  })

  it("is loaded again by itself", () => {
    const run = towers()
    strikeAt(run)
    play(run, {}, 5)
    expect(isLoaded(run)).toBe(false)
    playUntil(run, isLoaded, {}, 600)
  })
})
