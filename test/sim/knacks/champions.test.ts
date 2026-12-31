import { describe, expect, it } from "vitest"
import { isAtTrick } from "@/src/sim/champions/champion"
import type { FoeName } from "@/src/sim/foes"
import { createCloud } from "@/src/sim/flour"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { play, playUntil } from "../play"
import { DEEDS, plantAt, sewn, whatOf } from "./deeds"
import { alone, atTrick, foesOf, knackIn, put, putLord } from "./arena"

/* How the knacks fare against champions, whose tricks no blow breaks off. */

const deeds = Object.keys(DEEDS)
const KINDS: readonly FoeName[] = ["puddlewick", "sloshpot", "leaflet"]
const CASES = deeds.flatMap((deed) => KINDS.map((kind) => ({ deed, kind })))

describe.each(CASES)("$deed against a champion $kind", ({ deed, kind }) => {
  const [hero, act] = DEEDS[deed]

  it("doesn't break off its trick, nor move it", () => {
    const run = alone(hero)
    const lord = atTrick(putLord(run, kind, 2.5))
    const { x } = lord
    act(run, lord)
    let { moodSteps } = lord
    for (let i = 0; i < 12 && lord.mood === "windup"; i += 1) {
      play(run, {}, 1)
      expect(isAtTrick(lord)).toBe(true)
      expect(lord.stunSteps).toBe(0)
      if (lord.mood === "windup") {
        expect(lord.moodSteps).toBeGreaterThanOrEqual(moodSteps)
        expect(lord.x).toBeCloseTo(x)
      }
      moodSteps = lord.moodSteps
    }
    expect(lord.moodSteps).toBeGreaterThan(0)
  })
})

describe("a champion that isn't at its trick", () => {
  /** For how many steps a foe can't do anything, and how far it is moved. */
  const stopped = (deed: string, isLord: boolean) => {
    const [hero, act] = DEEDS[deed]
    const run = alone(hero)
    const foe = (isLord ? putLord : put)(run, "sloshpot", 2.5)
    // It would have to think of something first.
    foe.moodSteps = -10_000
    const { x } = foe
    act(run, foe)
    let steps = 0
    let far = 0
    for (let i = 0; i < 200; i += 1) {
      play(run, {}, 1)
      if (run.freeze === 0 && foe.stunSteps > 0) steps += 1
      far = Math.max(far, Math.abs(foe.x - x))
    }
    return { steps, far }
  }

  it.each(deeds)("is stopped by %s, but for less long than others", (deed) => {
    const plain = stopped(deed, false)
    const lord = stopped(deed, true)
    expect(plain.steps).toBeGreaterThan(0)
    expect(lord.steps).toBeLessThan(plain.steps)
    // At a tug, it is she who comes, and strikes.
    const isTug = deed.includes("tug")
    if (!isTug) expect(lord.far).toBeLessThanOrEqual(plain.far)
  })

  it("goes on with its wait after the ring, and doesn't begin it anew", () => {
    const [, act] = DEEDS["the ring of the bell"]
    const run = alone("bellguard")
    const lord = putLord(run, "sloshpot", 2.5)
    lord.moodSteps = 12
    act(run, lord)
    expect(lord.moodSteps).toBeGreaterThanOrEqual(12)
  })

  it("is held by a flower only once before it has attacked again", () => {
    const run = alone("foxglove")
    const lord = putLord(run, "sloshpot", 5)
    lord.moodSteps = -400
    let held = 0
    const count = () => {
      const { flowers } = knackIn(run, "foxglove")
      const isHeld = flowers.some(({ foe }) => foe === lord.id)
      if (!isHeld && flowers.length > 0) flowers.length = 0
      if (flowers.length === 0) plantAt(run, lord)
      return isHeld
    }
    for (let i = 0; i < 300; i += 1) {
      play(run, {}, 1)
      if (count()) held += 1
    }
    expect(held).toBeGreaterThan(10)
    expect(held).toBeLessThan(60)
    const attacks = lord.reign?.attacks ?? 0
    Object.assign(lord, { moodSteps: 300 })
    playUntil(run, () => (lord.reign?.attacks ?? 0) > attacks)
    playUntil(run, () => lord.mood === "idle" || count(), {}, 900)
    playUntil(run, count)
  })
})

describe("a champion that is robbed", () => {
  const robbed = (mood: "idle" | "trick") => {
    const run = alone("magpie")
    const lord = putLord(run, "sloshpot", 2.5)
    if (mood === "trick") atTrick(lord)
    play(run, { spell: true }, 14)
    const magpie = knackIn(run, "magpie")
    expect(magpie.collar).toHaveLength(1)
    return { run, lord, magpie }
  }

  it("is without its trick for a while, and then it is back", () => {
    const { run, lord, magpie } = robbed("idle")
    const isWithout = () => magpie.robbed[lord.id]?.steps > 0
    expect(isWithout()).toBe(true)
    let steps = 0
    while (isWithout()) {
      if (lord.reign) lord.reign.attacks = 1
      play(run, {}, 1)
      expect(lord.mood).toBe("idle")
      steps += 1
    }
    expect(steps).toBeLessThan(120)
    run.hero.x = lord.x - 5 * CELL
    playUntil(run, () => isAtTrick(lord))
  })

  it("keeps it in the middle of the trick, though what shines is gone", () => {
    const { run, lord, magpie } = robbed("trick")
    expect(magpie.robbed[lord.id].steps).toBe(0)
    playUntil(run, () => lord.mood === "strike")
    playUntil(run, () => lord.mood === "rest")
  })

  it("has nothing new until some time later", () => {
    const { run, magpie } = robbed("trick")
    magpie.collar = []
    const events = play(run, { spell: true }, 14)
    expect(whatOf(events)).not.toContain("stole")
  })
})

describe("a champion in flour", () => {
  it("comes to the end of its trick all the same", () => {
    const run = alone("miller")
    const lord = atTrick(putLord(run, "sloshpot", 4))
    const sow = () => {
      const { x, y } = lord
      const cloud = createCloud(1, { x, y: y - 40, vx: 0, vy: 0 })
      cloud.reach = cloud.fullReach
      knackIn(run, "miller").clouds = [cloud]
      return false
    }
    playUntil(run, () => sow() || lord.mood === "rest", {}, 900)
  })
})

describe("the grandmother", () => {
  it("doesn't pull a champion down that flies on her thread", () => {
    const run = alone("grandmother")
    const lord = atTrick(putLord(run, "biter", 3, 3))
    const { y } = lord
    sewn(run, lord).hemSteps = 20
    play(run, {}, 10)
    expect(isAtTrick(lord)).toBe(true)
    expect(Math.abs(lord.y - y)).toBeLessThan(CELL)
  })

  it("flies to a champion, as to all that is too heavy to pull", () => {
    const run = alone("grandmother")
    const lord = putLord(run, "sloshpot", 7)
    lord.moodSteps = -10_000
    sewn(run, lord)
    const { x } = lord
    const from = run.hero.x
    play(run, { spell: true }, 1)
    playUntil(run, () => knackIn(run, "grandmother").pull === null)
    expect(Math.abs(lord.x - x)).toBeLessThan(CELL)
    expect(run.hero.x - from).toBeGreaterThan(3 * CELL)
  })

  it("answers the strike of a trick, and is past it, while it goes on", () => {
    const run = alone("grandmother")
    const lord = atTrick(putLord(run, "sloshpot", 2))
    playUntil(run, () => lord.mood === "strike")
    run.hero.x = lord.x - 2 * CELL
    run.hero.facing = 1
    hurtFoe(run, lord, 10, 1, { kind: "swing" })
    expect(lord.mood).toBe("strike")
    expect(lord.stunSteps).toBe(0)
    expect(foesOf(run)).toContain(lord)
  })
})
