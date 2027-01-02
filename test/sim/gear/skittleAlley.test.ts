import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { WHOLE } from "@/src/sim/gear"
import { BALL_REACH, FLIES_WITHIN } from "@/src/sim/gear/powers/skittleAlley"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { lossOf, putFoe } from "@/test/sim/finds/field"
import { play, playUntil } from "@/test/sim/play"
import { inField } from "./dress"

const SOME = 2
const NEXT = 90
const FLIGHT = 40
const inAlley = (count: number) => inField("skittleAlley", count)
const swing = (run: Run) => [
  ...play(run, { attack: true }, 1),
  ...play(run, {}, FLIGHT),
]
const dash = (run: Run) => [
  ...play(run, { dash: true }, 1),
  ...play(run, {}, FLIGHT),
]
const told = (events: ReturnType<typeof play>, word: string) =>
  events.filter((one) => one.type === "power" && one.what === word).length

describe("the Skittle Alley", () => {
  it("has who is hit fly into the next, and hurt it", () => {
    const behind = (count: number) => {
      const run = inAlley(count)
      putFoe(run, NEXT)
      const other = putFoe(run, NEXT + FLIES_WITHIN * 0.8)
      swing(run)
      return lossOf(other)
    }
    expect(behind(1)).toBe(0)
    expect(behind(SOME)).toBeGreaterThan(0)
  })

  it("lets that one fly on into another, each only once", () => {
    const run = inAlley(SOME)
    putFoe(run, NEXT)
    const others = [1, 2].map((i) => putFoe(run, NEXT + i * 200))
    const events = swing(run)
    for (const other of others) expect(lossOf(other)).toBeGreaterThan(0)
    expect(told(events, "clack")).toBe(1)
    expect(told(events, "strike")).toBe(1)
  })

  it("lets nobody in the next room fly on for who was hit in this one", () => {
    const run = inAlley(SOME)
    const ids = [NEXT, NEXT + FLIES_WITHIN].map((far) => putFoe(run, far).id)
    play(run, { attack: true }, 1)
    playUntil(run, () => run.gear.powers.flights.length > 0)
    enterRoom(run, run.at, run.hero)
    // The foes of each room are counted from the first on.
    run.rooms[run.at].foes = []
    const [foe, other] = [1, 1.5].map((far) => putFoe(run, FLIES_WITHIN * far))
    Object.assign(foe, { id: ids[0] })
    Object.assign(other, { id: ids[1] })
    play(run, {}, FLIGHT)
    expect(lossOf(other)).toBe(0)
  })

  it("has whoever falls hit the next as well", () => {
    const run = inAlley(SOME)
    putFoe(run, NEXT, { health: 1 })
    const other = putFoe(run, NEXT + 250)
    swing(run)
    expect(lossOf(other)).toBeGreaterThan(0)
  })

  it("throws a lone foe no farther than ever", () => {
    const farOf = (count: number) => {
      const run = inAlley(count)
      const foe = putFoe(run, NEXT)
      swing(run)
      return foe.x - run.hero.x
    }
    expect(farOf(SOME)).toBeCloseTo(farOf(0))
  })

  it("never has who stands firm fly", () => {
    const run = inAlley(SOME)
    putFoe(run, NEXT, { kind: "eiderdowager" })
    const other = putFoe(run, NEXT + FLIES_WITHIN * 0.8)
    swing(run)
    expect(lossOf(other)).toBe(0)
  })

  it("makes a ball of who dashes, if all is worn", () => {
    const run = inAlley(SOME)
    const spared = putFoe(run, NEXT)
    dash(run)
    expect(lossOf(spared)).toBe(0)

    const whole = inAlley(WHOLE)
    const foe = putFoe(whole, NEXT)
    const other = putFoe(whole, NEXT + 250)
    dash(whole)
    expect(lossOf(foe)).toBeGreaterThan(0)
    expect(lossOf(other)).toBeGreaterThan(0)
  })

  it("throws them the way that it rolls, wherever the hero looks", () => {
    const run = inAlley(WHOLE)
    const foe = putFoe(run, -NEXT)
    const { x } = foe
    Object.assign(run.hero, { facing: 1, move: "dash", moveSteps: 0, vx: -9 })
    run.stats.ownDash = "grandmother"
    playUntil(run, () => lossOf(foe) > 0)
    play(run, {}, FLIGHT)
    expect(foe.x).toBeLessThan(x)
  })

  it("isn't hurt by who the ball has just hit", () => {
    const run = inAlley(WHOLE)
    run.hero.safeSteps = 0
    const foe = putFoe(run, NEXT)
    play(run, { dash: true }, 1)
    playUntil(run, () => lossOf(foe) > 0)
    const { health } = run.hero
    hurtHero(run, 10, foe.x)
    expect(run.hero.health).toBe(health)
  })

  it("bounces off who stands firm", () => {
    const run = inAlley(WHOLE)
    const lord = putFoe(run, 400, { kind: "eiderdowager" })
    play(run, { dash: true }, 1)
    playUntil(run, () => lossOf(lord) > 0)
    playUntil(run, ({ freeze }) => freeze === 0)
    play(run, {}, 1)
    expect(run.hero.vx).toBeLessThan(0)
    expect(run.hero.move).toBe("free")
  })

  it("hits each only once in a dash, and nobody farther off than it is wide", () => {
    const run = inAlley(WHOLE)
    const foe = putFoe(run, NEXT)
    const behind = putFoe(run, -BALL_REACH - 100)
    const events = dash(run)
    expect(lossOf(behind)).toBe(0)
    const hits = events.filter(
      (one) => one.type === "foeHit" && one.foe === foe.id,
    )
    expect(hits).toHaveLength(1)
  })
})
