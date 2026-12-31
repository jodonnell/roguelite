import { describe, expect, it } from "vitest"
import { play, playUntil } from "../play"
import { foeOf, foesOf, give, knackOf, magpieIn, pressKnack } from "./magpie"

const isStanding = (run: ReturnType<typeof magpieIn>) =>
  knackOf(run).lying.some(({ trinket }) => trinket === "ink")

describe("the ink", () => {
  const withDecoy = (floor: string, isLeft = false) => {
    const run = magpieIn(floor)
    const { foes } = run.rooms[run.at]
    run.rooms[run.at].foes = []
    run.hero.safeSteps = 10_000
    give(run, "ink")
    pressKnack(run, { left: isLeft })
    playUntil(run, () => isStanding(run))
    play(run, {}, 1)
    run.rooms[run.at].foes = foes
    return run
  }

  it("draws foes to it, away from the magpie", () => {
    // The sloshpot always looks to where the hero is.
    const run = withDecoy("#..........@....s....#", false)
    const foe = foeOf(run)
    const [decoy] = knackOf(run).lying
    foe.x = (decoy.x + run.hero.x) / 2
    play(run, {}, 5)
    expect(foe.facing).toBe(Math.sign(decoy.x - run.hero.x))
    playUntil(run, () => !isStanding(run))
    play(run, {}, 5)
    playUntil(run, () => foe.facing === Math.sign(run.hero.x - foe.x))
  })

  it("splashes whoever strikes it", () => {
    const run = withDecoy("#..........@....c....#")
    const foe = foeOf(run)
    const [decoy] = knackOf(run).lying
    play(run, {}, 30)
    Object.assign(foe, { x: decoy.x, mood: "strike", moodSteps: 0 })
    playUntil(run, () => !isStanding(run))
    expect(foe.stunSteps).toBeGreaterThan(0)
  })

  it("is forgotten in the next room", () => {
    const run = withDecoy("#..........@....s....#")
    expect(run.lure).not.toBeNull()
    foesOf(run).length = 0
    playUntil(run, () => !isStanding(run))
    play(run, {}, 1)
    expect(run.lure).toBeNull()
  })
})
