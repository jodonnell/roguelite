import { describe, expect, it } from "vitest"
import { findNames, type FindName } from "@/src/sim/finds"
import { loseFind } from "@/src/sim/finds/bag"
import { LATE_STEPS } from "@/src/sim/finds/lateClock"
import type { Run } from "@/src/sim/state"
import type { Foe } from "@/src/sim/foes/foe"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, putFoe } from "./field"

const isReady = ({ freeze, hero }: Run) => freeze === 0 && hero.move === "free"
/** Is touched by a foe that then is gone. */
const touch = (run: Run) => {
  playUntil(run, isReady)
  const foe = putFoe(run, 0)
  run.hero.safeSteps = 0
  play(run, {}, 1)
  const room = run.rooms[run.at]
  room.foes = room.foes.filter((other) => other !== foe)
  run.hero.safeSteps = Infinity
}
const fell = (run: Run, foe: Foe) => {
  playUntil(run, isReady)
  foe.safeSteps = 0
  foe.health = 1
  run.hero.x = foe.x - 100
  run.hero.facing = 1
  play(run, { attack: true }, 1)
  playUntil(run, () => !run.rooms[run.at].foes.includes(foe), {}, 60)
}
const lostBy = (run: Run) => run.stats.health - run.hero.health
const plain = fieldWith([])
touch(plain)

describe("the clock that runs late", () => {
  it("has a wound come only a while later, and all of it", () => {
    const run = fieldWith(["lateClock"])
    touch(run)
    expect(lostBy(run)).toBe(0)
    play(run, {}, LATE_STEPS / 2)
    expect(lostBy(run)).toBe(0)
    play(run, {}, LATE_STEPS)
    expect(lostBy(run)).toBe(lostBy(plain))
    play(run, {}, LATE_STEPS * 2)
    expect(lostBy(run)).toBe(lostBy(plain))
  })

  it("gives back no more than was lost when honey took a part of it", () => {
    const honey = lostBy(plain) / 2
    const run = fieldWith(["lateClock"])
    run.hero.honey = honey
    run.hero.health -= honey
    const { health } = run.hero
    touch(run)
    expect(run.hero.health).toBe(health)
    play(run, {}, LATE_STEPS * 2)
    expect(run.hero.health).toBe(health - lostBy(plain) + honey)
  })

  it("has nothing to put off when honey took all of it", () => {
    const run = fieldWith(["lateClock"])
    run.hero.honey = lostBy(plain)
    touch(run)
    expect(run.finds.saved.lateClock ?? 0).toBe(0)
  })

  it("forgets it if a foe falls before that", () => {
    const run = fieldWith(["lateClock"])
    const foe = putFoe(run, 300)
    touch(run)
    fell(run, foe)
    play(run, {}, LATE_STEPS * 2)
    expect(lostBy(run)).toBe(0)
  })

  it("can put off only one at a time", () => {
    const run = fieldWith(["lateClock"])
    touch(run)
    touch(run)
    expect(lostBy(run)).toBe(lostBy(plain))
  })

  it("leaves the last blow as it was", () => {
    const run = fieldWith(["lateClock"])
    run.hero.health = 2
    touch(run)
    expect(run.ending).toBe("fallen")
  })
})

describe("the last candle-end", () => {
  it("lights one more flame for each who falls, and they burn harder", () => {
    const run = fieldWith(["lastCandleEnd"])
    const foe = putFoe(run, 0)
    const burnt = () => {
      foe.x = run.hero.x + 110
      const before = foe.health
      play(run, {}, 100)
      return before - foe.health
    }
    expect(burnt()).toBe(0)
    fell(run, putFoe(run, 500))
    const once = burnt()
    expect(once).toBeGreaterThan(0)
    foe.x = 100
    fell(run, putFoe(run, 500))
    expect(burnt()).toBeGreaterThan(once)
  })

  it("goes out with a wound", () => {
    const run = fieldWith(["lastCandleEnd"])
    fell(run, putFoe(run, 200))
    touch(run)
    const foe = putFoe(run, 110)
    play(run, {}, 100)
    expect(lossOf(foe)).toBe(0)
    expect(run.finds.things).toHaveLength(0)
  })
})

describe("a spare tomorrow", () => {
  const fall = (run: Run) => {
    run.hero.health = 1
    touch(run)
  }

  it("eats another find each time that the hero falls, and itself last", () => {
    const run = fieldWith(["spareTomorrow", "pickledBees", "lateClock"])
    for (const left of [2, 1, 0]) {
      fall(run)
      expect(run.ending).toBeNull()
      expect(run.hero.health).toBeGreaterThan(1)
      expect(run.hero.health).toBeLessThan(run.stats.health)
      expect(run.finds.has).toHaveLength(left)
      if (left > 0) expect(run.finds.has).toContain("spareTomorrow")
    }
    fall(run)
    expect(run.ending).toBe("fallen")
  })
})

describe("a find that is gone", () => {
  it.each(findNames)("leaves nothing of %s behind", (name: FindName) => {
    const run = fieldWith([name])
    putFoe(run, 200)
    play(run, { right: true, dash: true, attack: true }, 1)
    play(run, {}, 10)
    loseFind(run, name)
    play(run, {}, 2)
    const { things, tallies, saved, force, stretch } = run.finds
    expect(things).toHaveLength(0)
    expect(run.lure).toBeNull()
    expect({ ...tallies, ...saved }).toEqual({})
    expect([force, stretch]).toEqual([1, 1])
  })
})
