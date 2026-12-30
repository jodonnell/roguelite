import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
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
