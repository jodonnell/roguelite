import { describe, expect, it } from "vitest"
import { type FindName, findOf } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import { dealCards } from "@/src/sim/finds/offers"
import { canTurnUp } from "@/src/sim/finds/spellbook"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import type { HeroName } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { alone, foesOf, knackIn, put } from "../knacks/arena"
import { whatOf } from "../knacks/deeds"

/* The finds that only the miller is offered: each has his flour or his stone do
 * something else. */

const MILLERS = ["wrongMill", "clingingDough", "runawaySails"] as const

const millerWith = (...finds: FindName[]) => {
  const run = alone("miller")
  for (const find of finds) giveFind(run, find)
  return run
}
const cloudsIn = (run: Run) => knackIn(run, "miller").clouds
const throwFlour = (run: Run) => {
  play(run, { spell: true }, 1)
  play(run, {}, 20)
}
const still = (foe: Foe) => Object.assign(foe, { stunSteps: 100_000 })
const hasBoom = (run: Run) => whatOf(run.events).includes("boom")

describe("the finds of the miller", () => {
  it.each(MILLERS)("%s turns up for him alone", (find) => {
    const has = (hero: HeroName) => canTurnUp(alone(hero), find)
    expect(has("miller")).toBe(true)
    expect(has("bellguard")).toBe(false)
    expect(has("foxglove")).toBe(false)
  })

  it("are never dealt to another", () => {
    const run = alone("magpie")
    const dealt = Array.from({ length: 60 }, () => dealCards(run)).flat()
    const owners = dealt.map((name) => findOf(name).hero ?? "magpie")
    expect(new Set(owners)).toEqual(new Set(["magpie"]))
  })
})

describe("the wrong mill", () => {
  const boomsWith = (foeAway: number | null, ...finds: FindName[]) => {
    const run = millerWith(...finds)
    const foe = foeAway === null ? null : still(put(run, "sloshpot", foeAway))
    throwFlour(run)
    let hasBurst = false
    for (let i = 0; i < 120; i += 1) {
      play(run, {}, 1)
      hasBurst ||= hasBoom(run)
    }
    return { hasBurst, loss: foe ? 10_000 - foe.health : 0 }
  }

  it("has a foe sneeze in the flour, and that sets it off", () => {
    expect(boomsWith(4, "wrongMill").hasBurst).toBe(true)
    expect(boomsWith(4, "wrongMill").loss).toBeGreaterThan(0)
    expect(boomsWith(4).hasBurst).toBe(false)
  })

  it("gets the one who sneezes, also if it was on its way through", () => {
    const run = millerWith("wrongMill")
    throwFlour(run)
    const foe = put(run, "candleback", 6)
    foe.x = cloudsIn(run)[0].x + CELL
    foe.mood = "strike"
    foe.moodSteps = 0
    playUntil(run, hasBoom, {}, 90)
    expect(foe.health).toBeLessThan(10_000)
  })

  it("waits for as long as nobody is in it", () => {
    expect(boomsWith(null, "wrongMill").hasBurst).toBe(false)
    expect(boomsWith(12, "wrongMill").hasBurst).toBe(false)
  })
})

describe("the clinging dough", () => {
  it("goes along with whoever it has met", () => {
    const run = millerWith("clingingDough")
    const foe = still(put(run, "sloshpot", 4))
    throwFlour(run)
    foe.x += 6 * CELL
    play(run, {}, 2)
    const [cloud] = cloudsIn(run)
    expect(Math.abs(cloud.x - foe.x)).toBeLessThan(CELL / 2)
  })

  it("waits for the first who walks into it", () => {
    const run = millerWith("clingingDough")
    const foe = still(put(run, "sloshpot", 12))
    throwFlour(run)
    const [cloud] = cloudsIn(run)
    expect(cloud.on).toBeNull()
    foe.x = cloud.x
    play(run, {}, 2)
    expect(cloud.on).toBe(foe.id)
  })

  it("puts one cloud on each, and stays where one falls", () => {
    const run = millerWith("clingingDough")
    const [one, other] = [4, 4.5].map((x) => still(put(run, "sloshpot", x)))
    throwFlour(run)
    throwFlour(run)
    const on = cloudsIn(run).map((cloud) => cloud.on)
    expect(on.toSorted()).toEqual([one.id, other.id].toSorted())
    run.rooms[run.at].foes = foesOf(run).filter((foe) => foe !== one)
    play(run, {}, 2)
    expect(cloudsIn(run)).toHaveLength(2)
    expect(cloudsIn(run).filter(({ on }) => on === null)).toHaveLength(1)
  })

  it("doesn't hold on to one for as long as it would hang", () => {
    const lasts = (away: number) => {
      const run = millerWith("clingingDough")
      still(put(run, "sloshpot", away))
      throwFlour(run)
      const from = run.step
      playUntil(run, (now) => cloudsIn(now).length === 0, {}, 600)
      return run.step - from
    }
    expect(lasts(4)).toBeLessThan(lasts(12) * 0.7)
  })
})

describe("the runaway sails", () => {
  const turnFor = (run: Run, steps: number, keys = {}) => {
    const floor = run.hero.y
    let high = 0
    for (let i = 0; i < steps; i += 1) {
      play(run, { spell: true, ...keys }, 1)
      high = Math.max(high, floor - run.hero.y)
    }
    return { high, now: floor - run.hero.y }
  }

  it("lift him off the ground with the turning stone", () => {
    expect(turnFor(millerWith(), 120).high).toBe(0)
    const { now } = turnFor(millerWith("runawaySails"), 120)
    expect(now).toBeGreaterThan(CELL)
  })

  it("take him higher with up held, and down again with down", () => {
    const run = millerWith("runawaySails")
    const { high } = turnFor(run, 120, { up: true })
    expect(high).toBeGreaterThan(3 * CELL)
    playUntil(run, ({ hero }) => hero.isGrounded, { spell: true, down: true })
    expect(run.hero.move).toBe("knack")
  })

  it("don't carry him for ever, but anew once he has stood", () => {
    const run = millerWith("runawaySails")
    turnFor(run, 60)
    expect(run.hero.isGrounded).toBe(false)
    playUntil(run, ({ hero }) => hero.isGrounded, { spell: true }, 600)
    play(run, {}, 90)
    expect(turnFor(run, 120).high).toBeGreaterThan(CELL)
  })

  it("get him further up than any jump, but not to the top of a tower", () => {
    const top = "#..............................#\n"
    const tower = `${"#".repeat(32)}\n${top.repeat(30)}#..............@...............#\n${"#".repeat(32)}`
    const run = alone("miller", tower)
    giveFind(run, "runawaySails")
    const { high } = turnFor(run, 400, { up: true })
    expect(high).toBeGreaterThan(6 * CELL)
    expect(high).toBeLessThan(12 * CELL)
  })

  it("let him drop as soon as he lets go", () => {
    const run = millerWith("runawaySails")
    turnFor(run, 140, { up: true })
    playUntil(run, ({ hero }) => hero.isGrounded, {}, 90)
  })
})

describe("all of them together", () => {
  it("have a foe carry the flour to its friends, and sneeze there", () => {
    const run = millerWith(...MILLERS)
    const foe = still(put(run, "sloshpot", 4))
    const friend = still(put(run, "sloshpot", 11))
    throwFlour(run)
    foe.x = friend.x - CELL
    playUntil(run, hasBoom, {}, 120)
    expect(friend.health).toBeLessThan(10_000)
  })
})
