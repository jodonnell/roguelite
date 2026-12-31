import { describe, expect, it } from "vitest"
import { HOUR_STEPS } from "@/src/sim/furniture/lastingHour"
import { hourOf, HOURS } from "@/src/sim/furniture/stoppedClock"
import type { Run } from "@/src/sim/state"
import type { HiddenWay } from "@/src/sim/hidden/hidden"
import { play, playUntil } from "../play"
import { goTo, standAt } from "../secrets/hide"
import { castleWith, inside, thing, wayPiece } from "./find"

const strikeClock = (run: Run, way: HiddenWay) => {
  const { x, y } = wayPiece(run, way)
  standAt(run, x - 70, y)
  run.hero.facing = 1
  play(run, {}, 2)
  play(run, { attack: true }, 3)
  play(run, {}, 50)
}

describe("a stopped clock", () => {
  it("goes on by an hour with each blow, and opens at thirteen", () => {
    const { run, way } = castleWith("thirteenth")
    goTo(run, way.room)
    const hours = [hourOf(wayPiece(run, way))]
    while (run.at === way.room && hours.length < 8) {
      strikeClock(run, way)
      hours.push(hourOf(wayPiece(run, way)))
    }
    expect(run.at).toBe(way.to)
    expect(hours.slice(0, -1).at(-1)).toBe(HOURS - 1)
  })

  it("waits for whoever still has to fight", () => {
    const { run, way } = castleWith("thirteenth", { from: 1 })
    const { foes } = run.rooms[way.room]
    goTo(run, way.room)
    if (foes.length === 0) return
    run.rooms[way.room].foes = [{ ...foes[0], x: 90, health: 1e6 }]
    for (let i = 0; i < 6; i += 1) {
      run.hero.safeSteps = 200
      strikeClock(run, way)
    }
    expect(run.at).toBe(way.room)
    expect(hourOf(wayPiece(run, way))).toBe(HOURS - 1)
  })
})

describe("the thirteenth hour", () => {
  it("is over after a while, and comes only once", () => {
    const { run, way } = inside("thirteenth")
    play(run, {}, HOUR_STEPS - 120)
    expect(run.at).toBe(way.to)
    playUntil(run, ({ at }) => at === way.room, {}, 300)
    wayPiece(run, way).state = "over"
    for (let i = 0; i < 6; i += 1) strikeClock(run, way)
    expect(run.at).toBe(way.room)
  })

  it("has coins that hang in the air", () => {
    const { run } = inside("thirteenth")
    const coin = thing(run, "stillCoin")
    const { gold } = run
    Object.assign(run.hero, { x: coin.x, y: coin.y })
    play(run, {}, 2)
    expect(run.gold).toBeGreaterThan(gold)
    expect(coin.state).toBe("taken")
  })
})
