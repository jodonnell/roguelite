import { describe, expect, it } from "vitest"
import { type FindName, findNames, findOf } from "@/src/sim/finds"
import { LATE_STEPS } from "@/src/sim/finds/lateClock"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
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
const swing = (run: Run) => {
  playUntil(run, isReady)
  run.hero.facing = 1
  play(run, { attack: true }, 1)
  playUntil(run, isReady)
}
/** Fells a foe right before the hero. */
const fellOne = (run: Run) => {
  playUntil(run, isReady)
  putFoe(run, 100, { health: 1 })
  swing(run)
}
const plainRun = (finds: readonly FindName[]) =>
  fieldWith(finds, { ownAttack: null })
const blowOf = (run: Run) => {
  playUntil(run, isReady)
  play(run, {}, 2)
  const foe = putFoe(run, 100)
  swing(run)
  run.rooms[run.at].foes = []
  return lossOf(foe)
}
const lostBy = (run: Run) => run.stats.health - run.hero.health
const plain = plainRun([])
const plainBlow = blowOf(plain)
touch(plain)

describe("all that is thorny at once", () => {
  it("still leaves a part of a hit, instead of mending the hero", () => {
    const thorny = findNames.filter((name) => findOf(name).theme === "thorns")
    const run = plainRun(thorny)
    touch(run)
    expect(lostBy(run)).toBeGreaterThan(0)
    expect(lostBy(run)).toBeLessThan(lostBy(plain))
  })
})

describe("a stone that is swung steadier than steady", () => {
  it("has no hit mend the hero", () => {
    const run = plainRun([])
    run.stats.steadiness = 1.5
    playUntil(run, isReady)
    run.hero.health = 10
    play(run, { attack: true }, 1)
    expect(run.hero.move).toBe("swing")
    run.hero.safeSteps = 0
    hurtHero(run, 8, run.hero.x + 50)
    expect(run.hero.health).toBeLessThanOrEqual(10)
  })
})

describe("the duchess's cushion", () => {
  it("throws needles at all around when the hero is hurt, once each", () => {
    const run = plainRun(["duchessCushion"])
    const near = [putFoe(run, -300), putFoe(run, 250)]
    const far = putFoe(run, 900)
    play(run, {}, 60)
    expect(lossOf(near[0])).toBe(0)
    touch(run)
    playUntil(run, () => near.every((foe) => lossOf(foe) > 0), {}, 60)
    const losses = near.map((foe) => lossOf(foe))
    play(run, {}, 60)
    expect(near.map((foe) => lossOf(foe))).toEqual(losses)
    expect(lossOf(far)).toBe(0)
    expect(run.finds.things).toHaveLength(0)
  })
})

describe("a table for one", () => {
  it("makes whoever is hurt a giant for a while, twice as strong", () => {
    const run = plainRun(["tableForOne"])
    expect(blowOf(run)).toBeCloseTo(plainBlow)
    touch(run)
    expect(blowOf(run)).toBeCloseTo(2 * plainBlow)
    play(run, {}, 1000)
    expect(blowOf(run)).toBeCloseTo(plainBlow)
  })

  it("has a giant swing farther, and shake the floor", () => {
    const run = plainRun(["tableForOne"])
    const foe = putFoe(run, 600)
    touch(run)
    playUntil(run, isReady)
    foe.x = run.hero.x + run.stats.reach * 1.15 + foe.width / 2
    swing(run)
    const once = lossOf(foe)
    expect(once).toBeGreaterThan(0)
    foe.x = run.hero.x - 150
    play(run, { jump: true }, 4)
    playUntil(run, ({ hero }) => hero.isGrounded)
    play(run, {}, 2)
    expect(lossOf(foe)).toBeGreaterThan(once)
  })
})

describe("the clock that runs late", () => {
  it("heals the wound if a foe falls soon enough", () => {
    const run = plainRun(["lateClock"])
    touch(run)
    expect(lostBy(run)).toBe(lostBy(plain))
    fellOne(run)
    expect(lostBy(run)).toBe(0)
  })

  it("heals nothing any more when it is too late", () => {
    const run = plainRun(["lateClock"])
    touch(run)
    play(run, {}, LATE_STEPS * 1.5)
    fellOne(run)
    expect(lostBy(run)).toBe(lostBy(plain))
  })

  it("heals only the last wound", () => {
    const run = plainRun(["lateClock"])
    touch(run)
    play(run, {}, LATE_STEPS / 2)
    touch(run)
    play(run, {}, LATE_STEPS * 0.75)
    fellOne(run)
    expect(lostBy(run)).toBe(lostBy(plain))
  })

  it("heals a wound once", () => {
    const run = plainRun(["lateClock"])
    run.hero.health = run.stats.health / 2
    const { health } = run.hero
    touch(run)
    fellOne(run)
    fellOne(run)
    expect(run.hero.health).toBe(health)
  })

  it("leaves the last blow as it was", () => {
    const run = plainRun(["lateClock"])
    run.hero.health = 2
    touch(run)
    expect(run.ending).toBe("fallen")
  })
})

describe("the last candle-end", () => {
  it("doubles blows below half health, and only there", () => {
    const run = plainRun(["lastCandleEnd"])
    const { health } = run.stats
    run.hero.health = health / 2 + 1
    expect(blowOf(run)).toBeCloseTo(plainBlow)
    run.hero.health = health / 2 - 1
    expect(blowOf(run)).toBeCloseTo(2 * plainBlow)
    run.hero.health = health
    expect(blowOf(run)).toBeCloseTo(plainBlow)
  })
})

describe("two finds of thorns", () => {
  it("make wounds smaller", () => {
    const lost = (finds: readonly FindName[]) => {
      const run = plainRun(finds)
      play(run, {}, 2)
      touch(run)
      return lostBy(run)
    }
    expect(lost(["lastCandleEnd"])).toBe(lostBy(plain))
    expect(lost(["lastCandleEnd", "duchessCushion"])).toBeLessThan(
      lostBy(plain),
    )
  })
})
