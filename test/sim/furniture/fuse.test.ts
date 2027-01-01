import { describe, expect, it } from "vitest"
import { NOWHERE } from "@/src/sim/furniture/piece"
import { createFoe } from "@/src/sim/stepFoes"
import { CELL } from "@/src/sim/grid"
import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { playUntil, runIn } from "../play"
import { ledgeOf, pieceOf, setOn, strikeAt } from "./roomWith"

/** It is laid through one room, so it is tried in that. */
const store = () => {
  const run = runIn(rooms.wickWalk.picture, { furniture: { 1: "fuse" } })
  const { homeX, homeY } = pieceOf(run)
  Object.assign(run.hero, { x: homeX - 2 * CELL, y: homeY, facing: 1 })
  run.rooms[run.at].foes.length = 1
  Object.assign(run.rooms[run.at].foes[0], { x: 60 * CELL, health: 500 })
  return run
}
const stateOf = (run: Run) => pieceOf(run).state
const until = (run: Run, state: string) =>
  playUntil(run, () => stateOf(run) === state, {}, 900)

describe("the longest fuse there is", () => {
  it("burns from the flint to the rocket, slower than the hero runs", () => {
    const run = store()
    strikeAt(run)
    until(run, "burns")
    const { x } = pieceOf(run)
    const from = run.step
    until(run, "rises")
    expect(pieceOf(run).x).toBeGreaterThan(x + 30 * CELL)
    const speed = (pieceOf(run).x - x) / (run.step - from)
    expect(speed).toBeLessThan(run.stats.speed)
  })

  it("takes whoever stands on the rocket up", () => {
    const run = store()
    strikeAt(run)
    setOn(run)
    const from = run.hero.y
    until(run, "hangs")
    expect(run.hero.y).toBe(ledgeOf(run).y)
    expect(run.hero.y).toBeLessThan(from - 5 * CELL)
  })

  it("bursts, and it rains gold, but only the first time", () => {
    const run = store()
    const loot = () => run.rooms[run.at].loot
    strikeAt(run)
    until(run, "gone")
    expect(loot().length).toBeGreaterThan(0)
    expect(ledgeOf(run)).toEqual(NOWHERE)
    until(run, "")
    loot().length = 0
    strikeAt(run)
    until(run, "gone")
    expect(loot()).toHaveLength(0)
  })

  it("burns the foes that it meets, and not the hero", () => {
    const run = store()
    const [foe] = run.rooms[run.at].foes
    strikeAt(run)
    until(run, "burns")
    const { x, health } = run.hero
    playUntil(run, () => {
      Object.assign(run.hero, { x: pieceOf(run).x, y: pieceOf(run).homeY })
      return pieceOf(run).x > x + 5 * CELL
    })
    expect(run.hero.health).toBe(health)
    run.hero.x = x
    playUntil(run, () => {
      Object.assign(foe, { x: pieceOf(run).x, y: pieceOf(run).y })
      return foe.health < 500
    })
  })

  it("burns one that nothing stuns only once as it runs by", () => {
    const run = store()
    const room = run.rooms[run.at]
    const { homeX, homeY } = pieceOf(run)
    const x = homeX + 8 * CELL
    const heavy = createFoe("vespergilt", 99, x, homeY - 3 * CELL)
    room.foes = [heavy]
    strikeAt(run)
    const events = playUntil(run, () => {
      // It can't get out of its way.
      Object.assign(heavy, { x, y: homeY - 3 * CELL, mood: "rest" })
      return pieceOf(run).x > x + 5 * CELL
    })
    const burns = events.filter(({ type }) => type === "foeHit")
    expect(burns).toHaveLength(1)
  })

  it("sets off a fountain that burns what flies over it", () => {
    const run = store()
    const [foe] = run.rooms[run.at].foes
    strikeAt(run)
    const { homeY } = pieceOf(run)
    playUntil(
      run,
      () => {
        // Well over the spark itself
        Object.assign(foe, { x: pieceOf(run).x - CELL, y: homeY - 3 * CELL })
        return foe.health < 500
      },
      {},
      900,
    )
  })

  /** A Candleback in full charge, so far along the floor. */
  const charge = (run: Run, column: number) => {
    const { homeX, homeY } = pieceOf(run)
    const foe = createFoe("candleback", 400, homeX + column * CELL, homeY)
    Object.assign(foe, { mood: "strike", facing: 1, health: 500 })
    run.rooms[run.at].foes.push(foe)
    return foe
  }

  it("is lit by a Candleback that charges over it, and burns on from there", () => {
    const run = store()
    const foe = charge(run, 16)
    until(run, "burns")
    expect(pieceOf(run).x).toBeGreaterThan(pieceOf(run).homeX + 14 * CELL)
    until(run, "rises")
    expect(foe.health).toBeLessThan(500)
  })

  it("is not lit by a Candleback that only walks there, or stands", () => {
    const run = store()
    const foe = charge(run, 16)
    for (let i = 0; i < 30; i += 1) {
      Object.assign(foe, { mood: "rest", moodSteps: 0 })
      playUntil(run, () => true)
    }
    expect(stateOf(run)).toBe("")
  })
})
