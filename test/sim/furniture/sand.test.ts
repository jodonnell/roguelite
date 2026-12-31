import { describe, expect, it } from "vitest"
import { RISE, RUN_STEPS, UPPER_HIGH } from "@/src/sim/furniture/sand"
import { crown } from "@/src/sim/champions/crown"
import { CELL } from "@/src/sim/grid"
import { eggTimer } from "@/src/sim/rooms/eggTimer"
import { createFoe } from "@/src/sim/stepFoes"
import { isInWall } from "@/test/tester/watch"
import { play, playUntil, runIn } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const timer = () => roomWith("sand", { 8: "1", 15: "o" }, 18)

describe("the sand", () => {
  it("stays where it is until the cork is struck", () => {
    const run = timer()
    const tops = [ledgeOf(run, 0).y, ledgeOf(run, 1).y]
    play(run, {}, 100)
    expect([ledgeOf(run, 0).y, ledgeOf(run, 1).y]).toEqual(tops)
  })

  it("sinks above and rises below, with whoever stands on it", () => {
    for (const [which, way] of [
      [0, UPPER_HIGH],
      [1, -RISE],
    ]) {
      const run = timer()
      const { y } = ledgeOf(run, which)
      setOn(run, which)
      strikeAt(run)
      play(run, {}, RUN_STEPS / 2)
      expect((ledgeOf(run, which).y - y) / way).toBeCloseTo(0.5, 1)
      expect(run.hero.y).toBeCloseTo(ledgeOf(run, which).y)
      play(run, {}, RUN_STEPS)
      expect(ledgeOf(run, which).y - y).toBeCloseTo(way)
      expect(run.hero.y).toBeCloseTo(ledgeOf(run, which).y)
    }
  })

  it("runs too when somebody sinks through it from above", () => {
    const run = timer()
    setOn(run, 0)
    play(run, {}, 5)
    expect(pieceOf(run).state).toBe("")
    play(run, { down: true, jump: true }, 40)
    expect(pieceOf(run).state).toBe("runs")
  })

  it("lifts what lies on it, so that nothing is buried", () => {
    const run = timer()
    const [jar] = run.rooms[run.at].props
    strikeAt(run)
    play(run, {}, RUN_STEPS + 10)
    expect(jar.y).toBeCloseTo(ledgeOf(run, 1).y)
    expect(pieceOf(run).state).toBe("done")
  })

  it("leaves a hero room to walk, all over the Egg Timer", () => {
    const { picture, furniture } = eggTimer
    const run = runIn(picture, { furniture })
    pieceOf(run).state = "done"
    const { left, right, y } = ledgeOf(run, 1)
    const { hero } = run
    Object.assign(hero, { x: left + hero.width / 2, y })
    playUntil(run, () => hero.x > right - CELL, { right: true })
    playUntil(run, () => hero.x < left + CELL, { left: true })
    expect(hero.y).toBe(y)
  })

  it.each([6, 26])("lifts no champion at its edge into the stone", (column) => {
    const { picture, furniture } = eggTimer
    const run = runIn(picture, { furniture })
    const room = run.rooms[run.at]
    const lord = crown(createFoe("sloshpot", 100, column * CELL, 16 * CELL))
    lord.stunSteps = Infinity
    room.foes = [lord]
    strikeAt(run)
    let isStuck = false
    play(run, {}, RUN_STEPS + 10, () => {
      isStuck ||= isInWall(lord, room.grid)
      return isStuck
    })
    expect(isStuck).toBe(false)
    expect(lord.y).toBeCloseTo(ledgeOf(run, 1).y)
  })

  it.each([6, 26])("lifts no hero at its edge into the stone", (column) => {
    const { picture, furniture } = eggTimer
    const run = runIn(picture, { furniture })
    const { grid } = run.rooms[run.at]
    run.rooms[run.at].foes = []
    strikeAt(run)
    const floor = { x: column * CELL, y: ledgeOf(run, 1).y }
    Object.assign(run.hero, floor, { vx: 0, vy: 0, isGrounded: true })
    let isStuck = false
    let { x } = run.hero
    playUntil(run, () => {
      // Nor does it jump aside.
      expect(Math.abs(run.hero.x - x)).toBeLessThan(CELL / 6)
      ;({ x } = run.hero)
      isStuck ||= isInWall(run.hero, grid)
      return isStuck || pieceOf(run).state === "done"
    })
    expect(isStuck).toBe(false)
    expect(run.hero.y).toBeCloseTo(ledgeOf(run, 1).y)
  })
})
