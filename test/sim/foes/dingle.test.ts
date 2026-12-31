import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const foeOf = (run: Run, kind: string): Foe => {
  const found = run.rooms[run.at].foes.find((foe) => foe.kind === kind)
  if (!found) throw new Error(`No ${kind} here`)
  return found
}
const isWarded = (run: Run) => foeOf(run, "sloshpot").isWarded

/** The pot is far off, so that it is left alone. */
const ROOM = `
##############################
#............................#
#............................#
#..................d.........#
#............................#
#............................#
#..@.....................s...#
##############################
`

describe("the dingle", () => {
  it("rings a ward around the other foes, after a warning", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 10_000
    playUntil(run, () => foeOf(run, "dingle").mood === "windup")
    expect(isWarded(run)).toBe(false)
    playUntil(run, isWarded)
    expect(foeOf(run, "dingle").mood).toBe("strike")
    expect(foeOf(run, "dingle").isWarded).toBe(false)
  })

  it("gives a ward that takes one blow, and then is gone", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 10_000
    playUntil(run, isWarded)
    const pot = foeOf(run, "sloshpot")
    const { health } = pot
    hurtFoe(run, pot, 5, 1)
    expect(run.events.map(({ type }) => type)).toContain("wardBroke")
    expect(pot.health).toBe(health)
    hurtFoe(run, pot, 5, 1)
    expect(pot.health).toBeLessThan(health)
  })

  it("is silenced by a blow before it rings", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 10_000
    const bell = foeOf(run, "dingle")
    playUntil(run, () => bell.mood === "windup")
    hurtFoe(run, bell, 1, 1)
    expect(bell.mood).toBe("idle")
    play(run, {}, 40)
    expect(isWarded(run)).toBe(false)
  })

  it("keeps away from the hero while it has company", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 10_000
    const bell = foeOf(run, "dingle")
    run.hero.x = bell.x - 2 * CELL
    const { x } = bell
    play(run, {}, 60)
    expect(bell.x).toBeGreaterThan(x + CELL)
  })

  it("comes down within reach once it is alone", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 10_000
    run.rooms[run.at].foes = [foeOf(run, "dingle")]
    playUntil(run, ({ hero }) => {
      const bell = foeOf(run, "dingle")
      return bell.y > hero.y - hero.height
    })
  })
})

describe("a dingle with nobody left to ring for", () => {
  const alone = () => {
    const run = runIn(ROOM)
    run.rooms[run.at].foes = [foeOf(run, "dingle")]
    return { run, bell: foeOf(run, "dingle") }
  }

  it("hangs itself over the hero, and drops", () => {
    const { run, bell } = alone()
    playUntil(run, () => bell.mood === "windup")
    expect(bell.attack).toBe("drop")
    expect(bell.y).toBeLessThan(run.hero.y - run.hero.height)
    expect(Math.abs(bell.x - run.hero.x)).toBeLessThan(CELL)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 120)
    expect(bell.mood).toBe("strike")
  })

  it("misses who steps aside far enough, and sits there, easy to hurt", () => {
    const { run, bell } = alone()
    playUntil(run, () => bell.mood === "windup")
    run.hero.x += 6 * CELL
    const events = playUntil(run, () => bell.mood === "rest", {}, 120)
    expect(events.map(({ type }) => type)).toContain("thud")
    expect(run.hero.health).toBe(run.stats.health)
    expect(bell.y).toBeGreaterThan(run.hero.y - CELL / 2)
    const { health } = bell
    hurtFoe(run, bell, 2, 1)
    expect(health - bell.health).toBeGreaterThan(2)
  })

  it("does so too if only another bell is left", () => {
    const { run, bell } = alone()
    run.hero.safeSteps = 1e6
    run.rooms[run.at].foes.push(createFoe("dingle", 9, bell.x + 90, bell.y))
    playUntil(run, () => bell.attack === "drop")
  })
})
