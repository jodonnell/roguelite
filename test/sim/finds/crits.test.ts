import { describe, expect, it } from "vitest"
import type { FindName } from "@/src/sim/finds"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, plungeDown, putFoe } from "./field"

const isReady = ({ freeze, hero }: Run) => freeze === 0 && hero.move === "free"
const swing = (run: Run) => {
  playUntil(run, isReady)
  run.hero.facing = 1
  const events = play(run, { attack: true }, 1)
  return [...events, ...playUntil(run, isReady)]
}
/** Is touched once, by a foe that then is gone. */
const touch = (run: Run) => {
  playUntil(run, isReady)
  const room = run.rooms[run.at]
  const foe = putFoe(run, 0)
  run.hero.safeSteps = 0
  play(run, {}, 1)
  room.foes = room.foes.filter((other) => other !== foe)
  run.hero.safeSteps = Infinity
  playUntil(run, isReady)
}
/** So many blows at a foe that stays where it is, and what each takes. */
const blows = (run: Run, count: number, wait = 0) => {
  const foe = putFoe(run, 100)
  const { x } = foe
  const { x: from } = run.hero
  return Array.from({ length: count }, () => {
    Object.assign(foe, { x, vx: 0 })
    run.hero.x = from
    const { health } = foe
    const events = swing(run)
    const isCrit = events.some((one) => one.type === "foeHit" && one.isCrit)
    const loss = health - foe.health
    play(run, {}, wait)
    return { loss, isCrit }
  })
}
const plainRun = (finds: readonly FindName[] = []) => {
  const run = fieldWith(finds, { ownAttack: null })
  play(run, {}, 2)
  return run
}
const [{ loss: plain }] = blows(plainRun(), 1)

describe("a crit", () => {
  it("does twice as much, and is told of", () => {
    const [{ loss, isCrit }] = blows(plainRun(["eggshellCrown"]), 1)
    expect(isCrit).toBe(true)
    expect(loss).toBeCloseTo(2 * plain)
  })

  it("is what a lucky blow is, for whoever has a lucky penny", () => {
    const run = plainRun()
    run.stats.luck = 1
    const [{ loss, isCrit }] = blows(run, 1)
    expect(isCrit).toBe(true)
    expect(loss).toBeCloseTo(2 * plain)
  })

  it("isn't doubled twice if it is lucky as well", () => {
    const run = plainRun(["eggshellCrown"])
    run.stats.luck = 1
    expect(blows(run, 1)[0].loss).toBeCloseTo(2 * plain)
  })

  it("does more with each find that has to do with crits", () => {
    const [{ loss: once }] = blows(plainRun(["eggshellCrown"]), 1)
    const both = plainRun(["eggshellCrown", "threeLeggedMetronome"])
    expect(blows(both, 1)[0].loss).toBeGreaterThan(once)
  })

  it("never comes from what a find does by itself", () => {
    const run = plainRun(["eggshellCrown", "cometOnALeash"])
    putFoe(run, 130)
    const events = play(run, {}, 200)
    expect(events.some(({ type }) => type === "nip")).toBe(true)
    expect(events.some((one) => one.type === "foeHit" && one.isCrit)).toBe(
      false,
    )
  })
})

describe("the three-legged metronome", () => {
  it("makes one hit in three a crit, but one never knows which", () => {
    const all = blows(plainRun(["threeLeggedMetronome"]), 60)
    const crits = all.filter(({ isCrit }) => isCrit)
    expect(crits).toHaveLength(all.length / 3)
    const places = all.flatMap(({ isCrit }, i) => (isCrit ? [i % 3] : []))
    expect(new Set(places).size).toBe(3)
    for (const { loss, isCrit } of all) {
      expect(loss).toBeCloseTo(isCrit ? 2 * plain : plain)
    }
  })
})

describe("the eggshell crown", () => {
  it("breaks with a wound, and hits all around", () => {
    const run = plainRun(["eggshellCrown"])
    const near = putFoe(run, 200)
    touch(run)
    expect(lossOf(near)).toBeGreaterThan(0)
    run.rooms[run.at].foes = []
    expect(blows(run, 1)[0].isCrit).toBe(false)
  })

  it("costs no more health than the wound itself", () => {
    const run = plainRun(["eggshellCrown"])
    const other = plainRun()
    touch(run)
    touch(other)
    expect(run.hero.health).toBe(other.hero.health)
  })

  it("is whole again in the next room", () => {
    const run = plainRun(["eggshellCrown"])
    touch(run)
    run.finds.at = -1
    play(run, {}, 2)
    expect(blows(run, 1)[0].isCrit).toBe(true)
  })
})

describe("a moon in a bucket", () => {
  it("has whoever is hit float up, and takes crits there", () => {
    const run = plainRun(["moonInABucket"])
    const foe = putFoe(run, 100, { isStill: false })
    const { y } = foe
    swing(run)
    const once = lossOf(foe)
    expect(once).toBeCloseTo(plain)
    playUntil(run, () => foe.y < y - 60)
    // It does no harm up there.
    expect(foe.dazedSteps).toBeGreaterThan(0)
    foe.x = run.hero.x + 90
    const events = swing(run)
    expect(events.some((one) => one.type === "foeHit" && one.isCrit)).toBe(true)
    play(run, {}, 400)
    expect(foe.isGrounded).toBe(true)
    expect(run.finds.things).toHaveLength(0)
  })

  it("can't lift the heavy ones", () => {
    const run = fieldWith(["moonInABucket"])
    const heavy = putFoe(run, 120, { kind: "tollcrab" })
    const { y } = heavy
    heavy.facing = 1
    swing(run)
    play(run, {}, 10)
    expect(heavy.y).toBeGreaterThan(y - 60)
    expect(run.finds.things).toHaveLength(0)
  })
})

describe("thunder in a sock", () => {
  it("strikes three of those near when a plunge comes down", () => {
    const run = fieldWith(["sockThunder"])
    const foes = [150, 220, 290, 360, 430].map((away) => putFoe(run, away))
    plungeDown(run)
    play(run, {}, 5)
    expect(foes.filter((foe) => lossOf(foe) > 0)).toHaveLength(3)
  })

  it("strikes whoever takes a crit", () => {
    const run = plainRun(["sockThunder", "eggshellCrown"])
    const events = Array.from({ length: 3 }, () => {
      putFoe(run, 100, { health: 1000 })
      return swing(run)
    }).flat()
    expect(
      events.some((one) => one.type === "find" && one.find === "sockThunder"),
    ).toBe(true)
  })
})
