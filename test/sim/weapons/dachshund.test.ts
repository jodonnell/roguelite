import { describe, expect, it } from "vitest"
import { craftIn } from "@/src/sim/craft"
import { hurtHero } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { LONGEST, MEAL } from "@/src/sim/weapons/ways/dachshund"
import { play, playUntil } from "@/test/sim/play"
import { apart, HALL, lostBy, wield } from "./wield"

const isFree = ({ hero }: Run) => hero.move === "free"
const dogOf = (run: Run) => craftIn(run.hero, "dachshund")
const grown = (size: number) => {
  const run = wield("dachshund", HALL)
  dogOf(run).size = size
  return run
}
const bite = (run: Run) => {
  const events = play(run, { attack: true }, 1)
  events.push(...playUntil(run, isFree))
  return events
}
/** How far away a foe can still be bitten. */
const reachOf = (size: number) => {
  let gap = 60
  for (; ; gap += 10) {
    const run = grown(size)
    apart(run, gap)
    bite(run)
    if (lostBy(run) === 0) return gap
  }
}

describe("the draught dachshund", () => {
  it("grows once it has eaten enough", () => {
    const run = grown(0)
    for (let i = 0; i < MEAL; i += 1) {
      expect(dogOf(run).size).toBe(0)
      apart(run, 30)
      bite(run)
    }
    expect(dogOf(run).size).toBe(1)
  })

  it("bites farther and harder the longer it is, and takes longer", () => {
    expect(reachOf(LONGEST)).toBeGreaterThan(1.8 * reachOf(0))
    const measured = [0, LONGEST].map((size) => {
      const run = grown(size)
      apart(run, 30)
      const { step } = run
      bite(run)
      return { lost: lostBy(run), steps: run.step - step }
    })
    expect(measured[1].lost).toBeGreaterThan(measured[0].lost * 1.8)
    expect(measured[1].steps).toBeGreaterThan(measured[0].steps)
  })

  it("never gets longer than it can be carried", () => {
    const run = grown(LONGEST)
    for (let i = 0; i < 2 * MEAL; i += 1) {
      apart(run, 30)
      bite(run)
    }
    expect(dogOf(run).size).toBe(LONGEST)
  })

  it("has more of a foe that it fells than of a bite", () => {
    const run = grown(0)
    apart(run, 30).health = 1
    bite(run)
    expect(dogOf(run).food).toBeGreaterThan(1)
  })

  it("snaps shots out of the air, and is fed by them", () => {
    const run = grown(0)
    run.rooms[run.at].foes = []
    launch(run, {
      look: "blot",
      damage: 5,
      gravity: 0,
      size: 30,
      x: run.hero.x + 90,
      y: run.hero.y - 40,
      vx: -1,
      vy: 0,
    })
    const types = bite(run).map(({ type }) => type)
    expect(run.shots).toEqual([])
    expect(types).not.toContain("burst")
    expect(dogOf(run).food).toBeGreaterThan(0)
  })

  it("is shorter again after a hit on the hero", () => {
    const run = grown(3)
    run.hero.safeSteps = 0
    hurtHero(run, 5, 0)
    expect(dogOf(run).size).toBeLessThan(3)
    expect(dogOf(run).size).toBeGreaterThan(0)
  })

  it("gets hungry in time", () => {
    const run = grown(LONGEST)
    run.rooms[run.at].foes = []
    play(run, {}, 1500)
    expect(dogOf(run).size).toBeLessThan(LONGEST)
  })

  it("is well worth feeding: long, it does far more in the same time", () => {
    const lostWith = (size: number) => {
      const run = wield("dachshund", HALL)
      const state = craftIn(run.hero, "dachshund")
      let lost = 0
      for (let i = 0; i < 200; i += 1) {
        state.size = size
        apart(run, 40)
        play(run, { attack: i % 2 === 0 }, 1)
        lost += lostBy(run)
      }
      return lost
    }
    expect(lostWith(LONGEST)).toBeGreaterThan(1.6 * lostWith(0))
  })
})
