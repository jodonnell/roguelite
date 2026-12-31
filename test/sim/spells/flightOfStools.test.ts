import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { spells } from "@/src/sim/spells"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil } from "@/test/sim/play"
import { cast, EMPTY, holding, lostBy, quietFoe, thingsOf } from "./cast"

/** A shaft that is much higher than anybody can jump. */
const SHAFT = `
################
${"#..............#\n".repeat(22)}#..@...........#
################
`

const stoolsLeft = (run: Run) => thingsOf(run, "flight")[0]?.reach ?? 0
const isFalling = ({ hero }: Run) => hero.vy > 0

/** Jumps from the air as soon as it falls, for as long as there is a stool. */
const climb = (run: Run) => {
  cast(run)
  let top = run.hero.y
  while (stoolsLeft(run) > 0) {
    playUntil(run, isFalling, { jump: true })
    play(run, {}, 1)
    play(run, { jump: true }, 1)
    top = Math.min(top, run.hero.y)
  }
  playUntil(run, isFalling, { jump: true })
  return Math.min(top, run.hero.y)
}

describe("A Flight of Footstools", () => {
  it("throws the hero up at once", () => {
    const run = holding("flightOfStools", EMPTY)
    const { y } = run.hero
    cast(run)
    playUntil(run, isFalling)
    expect(run.hero.y).toBeLessThan(y - 2 * CELL)
  })

  it("carries it far higher than it could jump, and then lets it fall", () => {
    const run = holding("flightOfStools", SHAFT)
    const { y } = run.hero
    expect(y - climb(run)).toBeGreaterThan(12 * CELL)
    expect(thingsOf(run, "flight")).toEqual([])
    const { vy } = run.hero
    play(run, {}, 1)
    play(run, { jump: true }, 1)
    expect(run.hero.vy).toBeGreaterThan(vy)
  })

  it("lands on whoever is under it, once for each stool", () => {
    const run = holding("flightOfStools", EMPTY)
    const { x, y } = run.hero
    cast(run)
    playUntil(run, isFalling)
    quietFoe(run, createFoe("candleback", 5, x, y))
    run.hero.safeSteps = 1000
    const before = stoolsLeft(run)
    play(run, { jump: true }, 1)
    expect(stoolsLeft(run)).toBe(before - 1)
    playUntil(run, () => lostBy(run) > 0)
    const lost = lostBy(run)
    run.hero.x += 5 * CELL
    play(run, {}, 60)
    expect(lostBy(run)).toBe(lost)
  })

  it("takes the stools away in the end, if nobody wants them", () => {
    const run = holding("flightOfStools", EMPTY)
    cast(run)
    playUntil(run, () => run.conjured.length === 0)
    playUntil(run, ({ hero }) => hero.isGrounded)
    expect(run.hero.airJumps).toBe(run.stats.airJumps)
  })

  it("is worth it once the hero falls, and can't jump any more", () => {
    const run = holding("flightOfStools", SHAFT)
    const isOfUse = () => spells.flightOfStools.aims(run).length > 0
    expect(isOfUse()).toBe(false)
    play(run, { jump: true }, 2)
    expect(isOfUse()).toBe(false)
    run.hero.airJumps = 0
    playUntil(run, isOfUse, { jump: true })
    expect(isFalling(run)).toBe(true)
  })
})
