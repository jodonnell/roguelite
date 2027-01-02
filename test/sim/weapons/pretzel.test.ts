import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { enterRoom } from "@/src/sim/doors"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { apart, HALL, lostBy, wield } from "./wield"

const isOut = ({ hero }: Run) => hero.thrown !== null
const isHome = (run: Run) => !isOut(run)
const throwIt = (run: Run, keys = {}) => {
  play(run, { attack: true, ...keys }, 1)
  playUntil(run, isOut, keys)
}
const alone = () => {
  const run = wield("pretzel", HALL)
  run.rooms[run.at].foes = []
  return run
}
/** How far it gets before it turns round. */
const flight = (run: Run, press?: number) => {
  let far = 0
  for (let step = 0; isOut(run); step += 1) {
    if (step > 200) throw new Error("It never came home")
    play(run, { attack: step === press }, 1)
    far = Math.max(far, (run.hero.thrown?.x ?? 0) - run.hero.x)
  }
  return far
}

describe("the homesick pretzel", () => {
  it("flies as far as it reaches, and comes home by itself", () => {
    const run = alone()
    throwIt(run)
    const far = flight(run)
    expect(far).toBeGreaterThan(run.stats.reach * 0.85)
    expect(far).toBeLessThan(run.stats.reach * 1.1)
    expect(run.events.map(({ type }) => type)).toContain("catch")
  })

  it("hits a foe on its way out, and harder on its way home", () => {
    const run = wield("pretzel", HALL)
    const foe = apart(run, 200)
    throwIt(run)
    const hits: number[] = []
    while (isOut(run)) {
      foe.x = run.hero.x + 200 + foe.width / 2
      for (const event of play(run, {}, 1)) {
        if (event.type === "foeHit") hits.push(event.damage)
      }
    }
    expect(hits).toHaveLength(2)
    expect(hits[1]).toBeGreaterThan(hits[0])
    expect(lostBy(run)).toBeCloseTo(hits[0] + hits[1])
  })

  it("spares what a foe falls apart into, until it comes home", () => {
    const run = wield("pretzel", HALL.replace("c", "m"))
    const whole = apart(run, run.stats.reach * 0.9)
    whole.health = 1
    throwIt(run)
    const parts = () => run.rooms[run.at].foes.filter((foe) => foe !== whole)
    playUntil(run, () => parts().length > 0)
    const healthOf = () => parts().map(({ health }) => health)
    const unhurt = healthOf()
    for (;;) {
      play(run, {}, 1)
      if (run.hero.thrown?.isReturning) break
      expect(healthOf()).toEqual(unhurt)
    }
    // They were thrown beyond its reach, and are on its way home now.
    for (const part of parts()) part.x = run.hero.x + run.stats.reach / 2
    playUntil(run, isHome)
    expect(healthOf()).not.toEqual(unhurt)
  })

  it("leaves the hand empty until it is back", () => {
    const run = alone()
    throwIt(run)
    playUntil(run, ({ hero }) => hero.move === "free")
    const { swings } = run.hero
    play(run, { attack: true }, 1)
    play(run, {}, 2)
    expect(run.hero.swings).toBe(swings)
  })

  it("comes home early when it is called", () => {
    const [called, left] = [alone(), alone()]
    throwIt(called)
    throwIt(left)
    playUntil(called, ({ hero }) => hero.move === "free")
    playUntil(left, ({ hero }) => hero.move === "free")
    expect(flight(called, 0)).toBeLessThan(flight(left))
  })

  it("isn't called by presses from before it had left the hand for good", () => {
    const [hasty, calm] = [alone(), alone()]
    for (const run of [hasty, calm]) {
      throwIt(run)
      for (let i = 0; run.hero.move === "swing"; i += 1) {
        play(run, { attack: run === hasty && i % 2 === 1 }, 1)
      }
    }
    expect(flight(hasty)).toBeCloseTo(flight(calm))
  })

  it("turns round at a wall", () => {
    const run = alone()
    const wall = (HALL.trim().indexOf("\n") - 1) * CELL
    run.hero.x = wall - 3 * CELL
    throwIt(run)
    expect(flight(run)).toBeLessThan(3 * CELL + 1)
  })

  it("can be thrown high while up is held", () => {
    const highest = (keys: { up?: boolean }) => {
      const run = alone()
      throwIt(run, keys)
      let top = Infinity
      while (run.hero.thrown && !run.hero.thrown.isReturning) {
        top = Math.min(top, run.hero.thrown.y)
        play(run, keys, 1)
      }
      return top
    }
    expect(highest({ up: true })).toBeLessThan(highest({}) - 2 * CELL)
  })

  it("bursts the shots that it meets", () => {
    const run = alone()
    throwIt(run)
    launch(run, {
      look: "blot",
      damage: 5,
      gravity: 0,
      size: 30,
      x: run.hero.x + 250,
      y: run.hero.y - run.hero.height / 2,
      vx: -4,
      vy: 0,
    })
    const events = playUntil(run, isHome)
    expect(events.map(({ type }) => type)).toContain("burst")
    expect(run.shots).toEqual([])
  })

  it("is in the hand again in the next room", () => {
    const run = alone()
    throwIt(run)
    const { exits } = run.castle.rooms[run.at]
    const [{ to, by }] = exits
    enterRoom(run, to, by)
    expect(isHome(run)).toBe(true)
  })
})
