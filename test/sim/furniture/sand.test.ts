import { describe, expect, it } from "vitest"
import { RISE, RUN_STEPS, UPPER_HIGH } from "@/src/sim/furniture/sand"
import { CELL } from "@/src/sim/grid"
import { createRoom } from "@/src/sim/room"
import { eggTimer } from "@/src/sim/rooms/eggTimer"
import { readPicture } from "@/src/sim/rooms/template"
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
    const run = runIn(eggTimer.picture)
    const room = createRoom(readPicture(eggTimer), [], 0, eggTimer.furniture)
    run.rooms[run.at] = { ...room, foes: [] }
    pieceOf(run).state = "done"
    const { left, right, y } = ledgeOf(run, 1)
    const { hero } = run
    Object.assign(hero, { x: left + hero.width / 2, y })
    playUntil(run, () => hero.x > right - CELL, { right: true })
    playUntil(run, () => hero.x < left + CELL, { left: true })
    expect(hero.y).toBe(y)
  })
})
