import { describe, expect, it } from "vitest"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const aisle = (rows = {}) => roomWith("trolley", { 10: "1", ...rows })

describe("the trolley", () => {
  it("rolls off the way it is struck, and comes to rest", () => {
    for (const facing of [1, -1] as const) {
      const run = aisle()
      const { x } = pieceOf(run)
      run.hero.x = 90
      run.hero.facing = facing
      strikeAt(run)
      play(run, {}, 30)
      expect((pieceOf(run).x - x) * facing).toBeGreaterThan(100)
      playUntil(run, () => pieceOf(run).vx === 0)
    }
  })

  it("takes the hero on it along, and can be struck from there", () => {
    const run = aisle()
    setOn(run)
    play(run, {}, 5)
    const from = run.hero.x
    playUntil(run, () => pieceOf(run).vx > 0, { attack: true })
    play(run, {}, 40)
    expect(run.hero.x - from).toBeGreaterThan(100)
    expect(run.hero.y).toBe(ledgeOf(run).y)
  })

  it("bumps back from a wall, and never gets into it", () => {
    const run = aisle()
    run.hero.x = 90
    pieceOf(run).x = 28 * 60
    strikeAt(run)
    let farthest = 0
    let hasTurned = false
    for (let i = 0; i < 200; i += 1) {
      play(run, {}, 1)
      farthest = Math.max(farthest, ledgeOf(run).right)
      hasTurned ||= pieceOf(run).vx < 0
    }
    expect(farthest).toBeLessThanOrEqual(31 * 60)
    expect(hasTurned).toBe(true)
  })

  it("runs over a foe in its way, and does the hero no harm", () => {
    const run = aisle({ 10: "1......c" })
    const [foe] = run.rooms[run.at].foes
    const { health } = foe
    Object.assign(run.hero, { x: foe.x + 60, y: 11 * 60, isGrounded: true })
    run.hero.safeSteps = 0
    foe.safeSteps = 0
    run.hero.x = 1700
    strikeAt(run)
    playUntil(run, () => foe.health < health)
    play(run, {}, 100)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("does nothing to a foe while it stands", () => {
    const run = aisle({ 10: "1.c" })
    const [foe] = run.rooms[run.at].foes
    const { health } = foe
    run.hero.x = 90
    play(run, {}, 120)
    expect(foe.health).toBe(health)
  })
})
